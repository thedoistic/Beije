'use client';

/**
 * Custom Package Selection Page
 * 
 * Main page for beije's custom package builder where users can:
 * - Browse products organized in collapsible groups
 * - Switch between menstrual and support product tabs
 * - Add/remove products with quantity controls
 * - View cart summary with delivery frequency
 * - Create personalized subscription packages
 * 
 * @page
 */

import { useState, useMemo } from 'react';
import { useAppSelector } from '@/lib/hooks';
import ProductGroup from '@/components/ProductGroup';
import PackageSummary from '@/components/PackageSummary';

/**
 * Main page component for custom package selection
 */
export default function CustomPackagePage() {
  // Redux state
  const products = useAppSelector((state) => state.package.products);
  const productGroups = useAppSelector((state) => state.package.productGroups);
  
  // Tab state - defaults to menstrual products
  const [activeTab, setActiveTab] = useState<'menstrual' | 'support'>('menstrual');

  /**
   * Filter product groups based on active tab
   * Memoized to prevent unnecessary recalculations
   */
  const filteredGroups = useMemo(() => {
    return productGroups.filter((g) => g.tab === activeTab);
  }, [productGroups, activeTab]);

  /**
   * Get all products for a specific group
   * @param groupId - The ID of the product group
   * @returns Array of products belonging to the group
   */
  const getGroupProducts = (groupId: string) => {
    return products.filter((p) => p.groupId === groupId);
  };

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl sm:text-3xl font-bold text-red-600">beije.</h1>
            <button className="px-5 py-2 border-2 border-gray-300 rounded-full text-sm font-medium hover:bg-gray-50 transition-colors">
              Kendi Paketini Oluştur →
            </button>
          </div>
        </div>
      </header>

      {/* Page Title */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Kendi Paketini Oluştur</h2>
          <p className="text-gray-700 text-base leading-relaxed">
            Tercih ve ihtiyaçların doğrultusunda seçeceğin ürünlerden ve miktarlardan, sana özel bir paket oluşturalım.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Products Section */}
          <div className="lg:col-span-2">
            {/* Tab Navigation */}
            <div className="mb-6 border-b-2 border-gray-200">
              <div className="flex gap-10">
                <button
                  onClick={() => setActiveTab('menstrual')}
                  className={`pb-3 px-1 font-normal text-base transition-colors relative ${
                    activeTab === 'menstrual'
                      ? 'text-gray-900'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Menstrüel Ürünler
                  {activeTab === 'menstrual' && (
                    <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gray-900"></div>
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('support')}
                  className={`pb-3 px-1 font-normal text-base transition-colors relative ${
                    activeTab === 'support'
                      ? 'text-gray-900'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Destekleyici Ürünler
                  {activeTab === 'support' && (
                    <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gray-900"></div>
                  )}
                </button>
              </div>
            </div>

            {/* Product Groups */}
            <div className="space-y-4">
              {filteredGroups.map((group) => (
                <ProductGroup
                  key={group.id}
                  group={group}
                  products={getGroupProducts(group.id)}
                />
              ))}
            </div>
          </div>

          {/* Summary Section (Desktop) */}
          <div className="lg:col-span-1">
            <PackageSummary />
          </div>
        </div>
      </main>
    </div>
  );
}
