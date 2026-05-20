import { useState, useEffect } from 'react';
import type { Product, ProductDetail as IProductDetail, Review, Summary } from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ProductGrid } from './components/ProductGrid';
import { ProductDetailHero } from './components/ProductDetailHero';
import { AISummaryCard } from './components/AISummaryCard';
import { ReviewItemCard } from './components/ReviewItemCard';
import { ReviewForm } from './components/ReviewForm';
import { pipeline, env } from '@xenova/transformers';
import { getApiUrl } from './apiConfig';

// Disable local model searches to prevent console 404 warnings
env.allowLocalModels = false;

function App() {
  // Navigation state
  const [activeProductId, setActiveProductId] = useState<string | null>(null);

  // App core states
  const [products, setProducts] = useState<Product[]>([]);
  const [productDetail, setProductDetail] = useState<IProductDetail | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);

  // Loading states
  const [isLoadingProducts, setIsLoadingProducts] = useState<boolean>(true);
  const [isLoadingDetails, setIsLoadingDetails] = useState<boolean>(false);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState<boolean>(false);
  const [generationProgress, setGenerationProgress] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Review Form states
  const [formAuthor, setFormAuthor] = useState<string>('');
  const [formRating, setFormRating] = useState<number>(5);
  const [formContent, setFormContent] = useState<string>('');
  const [isSubmittingReview, setIsSubmittingReview] = useState<boolean>(false);
  const [showRegenerateHint, setShowRegenerateHint] = useState<boolean>(false);

  // Pagination states
  const [reviewOffset, setReviewOffset] = useState<number>(0);
  const [hasMoreReviews, setHasMoreReviews] = useState<boolean>(true);
  const [totalReviewCount, setTotalReviewCount] = useState<number>(0);

  // Fetch initial products list
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setIsLoadingProducts(true);
    setErrorMessage(null);
    try {
      const response = await fetch(getApiUrl('/api/products?limit=50&offset=0'));
      const result = await response.json();
      if (result.success) {
        setProducts(result.data);
      } else {
        setErrorMessage(result.error || 'Failed to fetch products');
      }
    } catch (err) {
      console.error(err);
      setErrorMessage('Could not connect to the backend server. Please make sure the backend is running.');
    } finally {
      setIsLoadingProducts(false);
    }
  };

  // Switch product detail views
  const handleSelectProduct = async (productId: string) => {
    setActiveProductId(productId);
    setIsLoadingDetails(true);
    setErrorMessage(null);
    setProductDetail(null);
    setReviews([]);
    setSummary(null);
    setShowRegenerateHint(false);
    setReviewOffset(0);
    setHasMoreReviews(true);

    try {
      // 1. Fetch Product Metadata
      const prodRes = await fetch(getApiUrl(`/api/products/${productId}`));
      const prodData = await prodRes.json();
      if (!prodData.success) throw new Error(prodData.error || 'Failed to load product details');
      setProductDetail(prodData.data);

      // We can grab total review counts from dashboard product item
      const dashboardProd = products.find(p => p.id === productId);
      setTotalReviewCount(dashboardProd?.reviewCount || 0);

      // 2. Fetch First Chunk of Reviews (Limit 5)
      const reviewRes = await fetch(getApiUrl(`/api/products/${productId}/reviews?limit=5&offset=0`));
      const reviewData = await reviewRes.json();
      if (reviewData.success) {
        setReviews(reviewData.data);
        setReviewOffset(5);
        if (reviewData.data.length < 5) {
          setHasMoreReviews(false);
        }
      }

      // 3. Fetch Valid Summary (handles 404 silently)
      const summaryRes = await fetch(getApiUrl(`/api/products/${productId}/summary`));
      if (summaryRes.ok) {
        const summaryData = await summaryRes.json();
        if (summaryData.success) {
          setSummary(summaryData.data);
        }
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Error occurred while loading product metrics.');
    } finally {
      setIsLoadingDetails(false);
    }
  };

  // Load more reviews (pagination)
  const handleLoadMoreReviews = async () => {
    if (!activeProductId || !hasMoreReviews) return;

    try {
      const response = await fetch(getApiUrl(`/api/products/${activeProductId}/reviews?limit=5&offset=${reviewOffset}`));
      const result = await response.json();
      if (result.success) {
        setReviews(prev => [...prev, ...result.data]);
        setReviewOffset(prev => prev + 5);
        if (result.data.length < 5) {
          setHasMoreReviews(false);
        }
      }
    } catch (err) {
      console.error('Failed to paginate reviews:', err);
    }
  };

  // Triggers summary creation
  const handleGenerateSummary = async () => {
    if (!activeProductId) return;
    setIsGeneratingSummary(true);
    setErrorMessage(null);
    setGenerationProgress('Connecting to reviews feed...');

    try {
      // 1. Fetch latest up-to-date reviews for summarization
      const reviewRes = await fetch(getApiUrl(`/api/products/${activeProductId}/reviews?limit=10&offset=0`));
      const reviewData = await reviewRes.json();
      if (!reviewData.success) {
        throw new Error(reviewData.error || 'Failed to load reviews for analysis.');
      }
      
      const reviewsToAnalyze: Review[] = reviewData.data;
      if (reviewsToAnalyze.length === 0) {
        throw new Error('No reviews are available to summarize.');
      }

      // 2. Aggregate review content to summarize
      const reviewsText = reviewsToAnalyze
        .map((r) => `[Rating: ${r.rating || 0}/5] ${r.content}`)
        .join('\n\n');

      // 3. Initialize/Load pipeline with progressive progress callback
      setGenerationProgress('Initializing AI model framework...');
      const summarizer = await pipeline('summarization', 'Xenova/distilbart-cnn-6-6', {
        progress_callback: (data: any) => {
          if (data.status === 'downloading') {
            const pct = data.progress ? data.progress.toFixed(1) : '0';
            setGenerationProgress(`Downloading AI weights (${pct}%)...`);
          } else if (data.status === 'progress') {
            const pct = data.progress ? data.progress.toFixed(1) : '0';
            setGenerationProgress(`Loading AI model: ${pct}%`);
          } else if (data.status === 'done') {
            setGenerationProgress(`Unpacking weights...`);
          } else if (data.status === 'ready') {
            setGenerationProgress('Model loaded. Running edge inference...');
          }
        }
      });

      // 4. Execute summarization in-browser
      setGenerationProgress('🧠 AI is reading and synthesizing your customer reviews...');
      const output = (await summarizer(reviewsText, {
        max_new_tokens: 120,
        min_new_tokens: 35,
      })) as any;
      const rawSummaryText = output[0].summary_text;

      // 5. Structure summary into beautiful Markdown template matching backend
      const avgRating = reviewsToAnalyze.reduce((sum, r) => sum + (r.rating || 0), 0) / reviewsToAnalyze.length;
      const sentiment = avgRating >= 4.5 ? 'Very Positive' : avgRating >= 3.5 ? 'Positive' : avgRating >= 2.5 ? 'Mixed' : 'Negative';

      const positiveReviews = reviewsToAnalyze.filter((r) => (r.rating || 0) >= 4);
      const criticalReviews = reviewsToAnalyze.filter((r) => (r.rating || 0) <= 3);

      const positivePoints: string[] = [];
      const negativePoints: string[] = [];

      positiveReviews.slice(0, 3).forEach((r) => {
        const clean = r.content.trim();
        if (clean) positivePoints.push(clean);
      });
      criticalReviews.slice(0, 3).forEach((r) => {
        const clean = r.content.trim();
        if (clean) negativePoints.push(clean);
      });

      if (positivePoints.length === 0) {
        positivePoints.push('Customers general feedback is warm and supportive.');
      }
      if (negativePoints.length === 0) {
        negativePoints.push('No notable negative points. Customer satisfaction is exceptionally high!');
      }

      const formattedMarkdown = `### ✨ AI Review Summary (${sentiment})
Based on an analysis of the last **${reviewsToAnalyze.length} reviews** (Average Customer Rating: **${avgRating.toFixed(1)} / 5.0**):

#### 🟢 What Customers Love
${positivePoints.map((p) => `- ${p}`).join('\n')}

#### 🔴 What Customers Dislike
${negativePoints.map((p) => `- ${p}`).join('\n')}

#### 💡 The AI Verdict
${rawSummaryText}`;

      // 6. Post the generated markdown summary to the backend for permanent DB persistence
      setGenerationProgress('Persisting AI summary in Neon database...');
      const saveResponse = await fetch(getApiUrl(`/api/products/${activeProductId}/reviews/summarize`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: formattedMarkdown }),
      });
      const saveResult = await saveResponse.json();
      if (!saveResult.success) {
        throw new Error(saveResult.error || 'Failed to persist summary.');
      }

      // 7. Update React state
      setSummary(saveResult.data);
      setShowRegenerateHint(false);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Error occurred during browser-based AI summarization.');
    } finally {
      setIsGeneratingSummary(false);
      setGenerationProgress('');
    }
  };

  // Submits a new review
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProductId || !formContent.trim()) return;

    setIsSubmittingReview(true);
    setErrorMessage(null);

    try {
      const response = await fetch(getApiUrl(`/api/products/${activeProductId}/reviews`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author: formAuthor.trim() || undefined,
          rating: formRating,
          content: formContent.trim(),
        }),
      });

      const result = await response.json();
      if (result.success) {
        // Prepend new review to list
        setReviews(prev => [result.data, ...prev]);
        setReviewOffset(prev => prev + 1); // shift pagination index
        setTotalReviewCount(prev => prev + 1);

        // Update dashboard count
        setProducts(prev => prev.map(p => p.id === activeProductId ? { ...p, reviewCount: p.reviewCount + 1 } : p));

        // Alert user they can regenerate the summary now
        setShowRegenerateHint(true);

        // Reset form
        setFormAuthor('');
        setFormContent('');
        setFormRating(5);
      } else {
        setErrorMessage(result.error || 'Failed to publish review');
      }
    } catch (err) {
      console.error(err);
      setErrorMessage('Could not connect to submit your review.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  // Format Date Helper
  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <>
      {/* Header Bar */}
      <Header
        activeProductId={activeProductId}
        onBack={() => setActiveProductId(null)}
      />

      {/* Main App Workarea */}
      <main className="main-content">
        {errorMessage && (
          <div className="error-container">
            <h3 className="error-title">⚠️ Service Alert</h3>
            <p className="error-desc">{errorMessage}</p>
            {!activeProductId && <button className="btn btn-primary" onClick={fetchProducts} style={{ alignSelf: 'center' }}>Try Again</button>}
          </div>
        )}

        {/* Dashboard Product List View */}
        {!activeProductId && (
          <div>
            <div className="dashboard-title-section">
              <h2 className="dashboard-title">Product Catalog</h2>
              <p className="dashboard-subtitle">Explore premium products and view real-time synthesized AI customer reviews.</p>
            </div>

            <ProductGrid
              products={products}
              isLoading={isLoadingProducts}
              onSelectProduct={handleSelectProduct}
            />
          </div>
        )}

        {/* Detailed Product View */}
        {activeProductId && (
          <div className="detail-layout">
            {isLoadingDetails ? (
              <div className="skeleton-loader">
                <div className="skeleton-card" style={{ height: '120px' }}></div>
                <div className="skeleton-card" style={{ height: '320px' }}></div>
              </div>
            ) : (
              productDetail && (
                <>
                  {/* Hero Product Info */}
                  <ProductDetailHero
                    product={productDetail}
                    totalReviewCount={totalReviewCount}
                  />

                  {/* AI Summary Highlight Widget */}
                  <AISummaryCard
                    summary={summary}
                    isGenerating={isGeneratingSummary}
                    generationProgress={generationProgress}
                    onGenerate={handleGenerateSummary}
                    formatDate={formatDate}
                  />

                  {/* Grid Splits: Reviews List & Form */}
                  <div className="reviews-grid-section">
                    
                    {/* Reviews List */}
                    <div className="reviews-container">
                      <h3 className="reviews-section-title">
                        Customer Feedback ({totalReviewCount})
                      </h3>
                      
                      {reviews.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '3rem', border: '1px dashed var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-muted)' }}>
                          No customer reviews have been written yet. Be the first to share your experience!
                        </div>
                      ) : (
                        <>
                          {reviews.map(review => (
                            <ReviewItemCard
                              key={review.id}
                              review={review}
                              formatDate={formatDate}
                            />
                          ))}

                          {hasMoreReviews && (
                            <div className="load-more-container">
                              <button className="btn btn-secondary" onClick={handleLoadMoreReviews}>
                                Load More Reviews
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    {/* Add Review Sidebar Form */}
                    <ReviewForm
                      onSubmit={handleSubmitReview}
                      formAuthor={formAuthor}
                      setFormAuthor={setFormAuthor}
                      formRating={formRating}
                      setFormRating={setFormRating}
                      formContent={formContent}
                      setFormContent={setFormContent}
                      isSubmitting={isSubmittingReview}
                      showRegenerateHint={showRegenerateHint}
                    />

                  </div>
                </>
              )
            )}
          </div>
        )}
      </main>

      {/* Premium Application Footer */}
      <Footer />
    </>
  );
}

export default App;
