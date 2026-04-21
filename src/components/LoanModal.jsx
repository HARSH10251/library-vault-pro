import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { X, Calendar } from 'lucide-react';
import { updateAsset } from '../lib/db';

const LoanModal = ({ asset, onClose, onUpdate }) => {
  const isBorrowed = asset.status === 'Borrowed';
  
  // Phase 3 Logic: Auto default currentDate and currentDate + 14
  const defaultIssue = format(new Date(), 'yyyy-MM-dd');
  const defaultDue = format(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd');

  const [formData, setFormData] = useState({
    borrowerName: asset.borrowerName || '',
    studentID: asset.studentID || '',
    issuedDate: asset.issuedDate || defaultIssue,
    dueDate: asset.dueDate || defaultDue,
    status: 'Borrowed',
  });

  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await updateAsset(asset.isbn, {
        ...formData,
        borrowerName: formData.borrowerName.trim(),
        studentID: formData.studentID.trim()
      });
      await onUpdate();
      onClose();
    } catch (err) {
      console.error(err);
      alert("Error saving loan data");
    } finally {
      setSaving(false);
    }
  };

  const handleReturn = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await updateAsset(asset.isbn, {
        borrowerName: null,
        studentID: null,
        issuedDate: null,
        dueDate: null,
        status: 'Available'
      });
      await onUpdate();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deepsea-900/80 backdrop-blur-sm">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="glass-panel w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl shadow-black/50 border border-deepsea-600/50"
        >
          <div className="p-6 border-b border-deepsea-700 flex justify-between items-center bg-deepsea-800/80">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-accent-blue/20 rounded-lg text-accent-blue">
                <Calendar className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-white tracking-tight">Loan Desk</h3>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors p-1 bg-deepsea-700/50 rounded-lg hover:bg-deepsea-600">
              <X className="w-5 h-5"/>
            </button>
          </div>
          
          <form className="p-6 space-y-4" onSubmit={handleSubmit}>
            <div className="mb-2 p-4 bg-deepsea-900/50 rounded-xl border border-deepsea-700">
              <h4 className="font-semibold text-white leading-tight">{asset.bookTitle}</h4>
              <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
                <span>{asset.author}</span>
                <span className="w-1 h-1 rounded-full bg-gray-600"></span>
                <span className="font-mono text-xs">{asset.originalID}</span>
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="label-text mb-1">Borrower Name</label>
                <input 
                  type="text" 
                  required
                  value={formData.borrowerName}
                  onChange={e => setFormData({...formData, borrowerName: e.target.value})}
                  className="input-field" 
                  placeholder="e.g. Jane Doe"
                  autoFocus
                />
              </div>

              <div>
                <label className="label-text mb-1">Student ID</label>
                <input 
                  type="text" 
                  required
                  value={formData.studentID}
                  onChange={e => setFormData({...formData, studentID: e.target.value})}
                  className="input-field" 
                  placeholder="e.g. ST-49219"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-text mb-1">Issued Date <span className="text-gray-500 text-xs font-normal">(Default: Today)</span></label>
                  <input 
                    type="date" 
                    required
                    value={formData.issuedDate}
                    onChange={e => setFormData({...formData, issuedDate: e.target.value})}
                    className="input-field [color-scheme:dark]" 
                  />
                </div>
                <div>
                  <label className="label-text mb-1">Due Date <span className="text-gray-500 text-xs font-normal">(Default: 14 Days)</span></label>
                  <input 
                    type="date" 
                    required
                    value={formData.dueDate}
                    onChange={e => setFormData({...formData, dueDate: e.target.value})}
                    className="input-field [color-scheme:dark]" 
                  />
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-deepsea-700 flex gap-3 justify-end items-center">
              {isBorrowed && (
                <button type="button" onClick={handleReturn} disabled={saving} className="btn-secondary text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/10 hover:border-emerald-500/50 mr-auto text-sm">
                  Mark as Returned
                </button>
              )}
              <button type="button" onClick={onClose} className="btn-secondary px-6 text-sm">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary px-6 text-sm">
                {saving ? 'Processing...' : (isBorrowed ? 'Update Loan Info' : 'Authorize Loan')}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default LoanModal;
