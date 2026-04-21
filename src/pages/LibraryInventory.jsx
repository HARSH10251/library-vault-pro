import { useEffect, useState } from 'react';
import { getLibraryAssets, updateAsset } from '../lib/db';
import LoanModal from '../components/LoanModal';
import { motion } from 'framer-motion';

const LibraryInventory = () => {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAsset, setSelectedAsset] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await getLibraryAssets();
      setAssets(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const calculateDerivedStatus = (asset) => {
    if (asset.status !== 'Borrowed') return { text: 'Available', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' };
    const current = new Date();
    const due = new Date(asset.dueDate);
    if (current > due || !asset.borrowerName) return { text: 'Overdue', color: 'bg-red-500/20 text-red-400 border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.2)]' };
    return { text: 'Loaned', color: 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30' };
  };

  const handleUpdate = async () => {
    await fetchData();
  };

  return (
    <div className="space-y-6 flex flex-col h-full min-h-[calc(100vh-6rem)]">
      <div>
        <h2 className="text-3xl font-bold text-white tracking-tight">Library Inventory</h2>
        <p className="text-gray-400 mt-1">Manage books, assets, and active loans.</p>
      </div>

      <div className="glass-card flex-1 overflow-hidden flex flex-col min-h-[300px]">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead>
              <tr className="border-b border-deepsea-700/50 bg-deepsea-800/80">
                <th className="p-4 text-sm font-semibold text-gray-300">BookID / ISBN</th>
                <th className="p-4 text-sm font-semibold text-gray-300">Title & Author</th>
                <th className="p-4 text-sm font-semibold text-gray-300">Categories</th>
                <th className="p-4 text-sm font-semibold text-gray-300">Status</th>
                <th className="p-4 text-sm font-semibold text-gray-300 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {assets.length === 0 && !loading && (
                <tr>
                  <td colSpan="5" className="p-12 text-center text-gray-500">
                    <div className="flex flex-col items-center gap-3">
                      <p>No items in inventory.</p>
                      <a href="/admin" className="text-accent-blue hover:text-blue-400">Upload data from the Admin panel &rarr;</a>
                    </div>
                  </td>
                </tr>
              )}
              {loading ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-gray-500 animate-pulse">
                    Loading inventory...
                  </td>
                </tr>
              ) : assets.map((asset, i) => {
                const statusInfo = calculateDerivedStatus(asset);
                return (
                  <motion.tr 
                    key={asset.isbn}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="border-b border-deepsea-700/50 hover:bg-deepsea-700/30 transition-colors"
                  >
                    <td className="p-4 text-sm text-gray-300 font-mono">{asset.originalID}</td>
                    <td className="p-4">
                      <div className="font-semibold text-white whitespace-normal">{asset.bookTitle}</div>
                      <div className="text-sm text-gray-400">{asset.author} {asset.purchaseYear && `(${asset.purchaseYear})`}</div>
                    </td>
                    <td className="p-4 text-sm text-gray-300">
                      <div className="flex flex-wrap gap-1 max-w-[200px]">
                        {asset.assignedCategories?.map(cat => (
                          <span key={cat} className="px-2 py-1 bg-deepsea-900/50 rounded-md text-xs border border-deepsea-600/50 text-gray-300">
                            {cat}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${statusInfo.color}`}>
                        {statusInfo.text}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => setSelectedAsset(asset)}
                        className="btn-secondary text-xs shadow-none border-deepsea-600/50 hover:border-accent-blue/50"
                      >
                        Manage Loan
                      </button>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedAsset && (
        <LoanModal 
          asset={selectedAsset} 
          onClose={() => setSelectedAsset(null)} 
          onUpdate={handleUpdate} 
        />
      )}
    </div>
  );
};

export default LibraryInventory;
