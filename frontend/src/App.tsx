import { useState, useEffect } from 'react';
import type { Product, ProductDetail as IProductDetail, Review, Summary } from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ProductGrid } from './components/ProductGrid';
import { ProductDetailHero } from './components/ProductDetailHero';
import { AISummaryCard } from './components/AISummaryCard';
import { ReviewItemCard } from './components/ReviewItemCard';
import { ReviewForm } from './components/ReviewForm';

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
      const response = await fetch('/api/products?limit=50&offset=0');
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
      const prodRes = await fetch(`/api/products/${productId}`);
      const prodData = await prodRes.json();
      if (!prodData.success) throw new Error(prodData.error || 'Failed to load product details');
      setProductDetail(prodData.data);

      // We can grab total review counts from dashboard product item
      const dashboardProd = products.find(p => p.id === productId);
      setTotalReviewCount(dashboardProd?.reviewCount || 0);

      // 2. Fetch First Chunk of Reviews (Limit 5)
      const reviewRes = await fetch(`/api/products/${productId}/reviews?limit=5&offset=0`);
      const reviewData = await reviewRes.json();
      if (reviewData.success) {
        setReviews(reviewData.data);
        setReviewOffset(5);
        if (reviewData.data.length < 5) {
          setHasMoreReviews(false);
        }
      }

      // 3. Fetch Valid Summary (handles 404 silently)
      const summaryRes = await fetch(`/api/products/${productId}/summary`);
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
      const response = await fetch(`/api/products/${activeProductId}/reviews?limit=5&offset=${reviewOffset}`);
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

    try {
      const response = await fetch(`/api/products/${activeProductId}/reviews/summarize`, {
        method: 'POST',
      });
      const result = await response.json();
      if (result.success) {
        setSummary(result.data);
        setShowRegenerateHint(false);
      } else {
        setErrorMessage(result.error || 'Failed to synthesize summary.');
      }
    } catch (err) {
      console.error(err);
      setErrorMessage('Communication error generating AI synthesis.');
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  // Submits a new review
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProductId || !formContent.trim()) return;

    setIsSubmittingReview(true);
    setErrorMessage(null);

    try {
      const response = await fetch(`/api/products/${activeProductId}/reviews`, {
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
