import { useState, useRef } from 'react';
import { UploadCloud, AlertTriangle, FileSpreadsheet, Download, Trash2, CheckCircle2 } from 'lucide-react';
import { parseLibraryExcel } from '../lib/excelParser';
import { batchAddAssets, purgeUploadSession } from '../lib/db';
import * as XLSX from 'xlsx';

const AdminSettings = () => {
  const [file, setFile] = useState(null);
  const [headers, setHeaders] = useState([]);
  const [mapping, setMapping] = useState({ isbn: '', title: '', author: '', category: '' });
  const [processing, setProcessing] = useState(false);
  const [toast, setToast] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileUpload = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;
    setFile(selected);

    // Read headers for mapping
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        // get just the first row headers
        const json = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
        if (json.length > 0) {
          setHeaders(json[0].filter(h => typeof h === 'string' && h.trim() !== ''));
        }
      } catch (err) {
        console.error("Failed to read headers", err);
      }
    };
    reader.readAsArrayBuffer(selected);
  };

  const handleImport = async () => {
    if (!mapping.isbn) {
      setToast({ type: 'error', message: 'You must map the ISBN/BookID column!' });
      return;
    }
    
    setProcessing(true);
    try {
      const assets = await parseLibraryExcel(file, mapping);
      if (assets.length === 0) {
         setToast({ type: 'warning', message: 'No valid rows found to import.' });
         return;
      }
      
      await batchAddAssets(assets);
      const latestUploadId = assets[0].uploadID;
      localStorage.setItem('latestUploadID', latestUploadId);
      
      setToast({ type: 'success', message: `Successfully imported ${assets.length} records! Session ID: ${latestUploadId}` });
      setFile(null);
      setHeaders([]);
      setMapping({ isbn: '', title: '', author: '', category: '' });
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      console.error(err);
      setToast({ type: 'error', message: 'Import failed: ' + err.message });
    } finally {
      setProcessing(false);
    }
  };

  const handleUndo = async () => {
    const lastSession = localStorage.getItem('latestUploadID');
    if (!lastSession) {
      setToast({ type: 'warning', message: 'No recent import session found to undo.' });
      return;
    }
    
    if (!window.confirm("Are you sure you want to completely purge the last import session?")) return;
    
    setProcessing(true);
    try {
      await purgeUploadSession(lastSession);
      localStorage.removeItem('latestUploadID');
      setToast({ type: 'success', message: 'Last session purged successfully!' });
    } catch (err) {
      console.error(err);
      setToast({ type: 'error', message: 'Purge failed: ' + err.message });
    } finally {
      setProcessing(false);
    }
  };

  const generateSample = () => {
    const ws = XLSX.utils.json_to_sheet([
      { "Book ID (Scan)": "BK-2024-001", "Book Title": "The Pragmatic Programmer", "Author Name": "Andrew Hunt", "Categories": "Software, Dev", "Shelf Weight": "1.2kg" },
      { "Book ID (Scan)": "BK-2023-092", "Book Title": "Clean Code", "Author Name": "Robert C. Martin", "Categories": "Engineering", "Shelf Weight": "1.5kg" }
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sample");
    XLSX.writeFile(wb, "library_sample.xlsx");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-white tracking-tight">Admin & Ingestion</h2>
        <p className="text-gray-400 mt-1">Configure mapping engine and manage batch uploads.</p>
      </div>

      {toast && (
        <div className={`p-4 rounded-xl flex items-center gap-3 border ${
          toast.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 
          toast.type === 'error' ? 'bg-red-500/10 border-red-500/30 text-red-400' :
          'bg-yellow-500/10 border-yellow-500/30 text-yellow-400'
        }`}>
          {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5"/> : <AlertTriangle className="w-5 h-5"/>}
          <span className="font-medium">{toast.message}</span>
        </div>
      )}

      {/* Upload & Mapping UI */}
      <div className="glass-card p-6 md:p-8 relative">
        <div className="absolute top-0 left-0 w-32 h-32 bg-accent-blue/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 relative">
          <h3 className="text-xl font-semibold text-white">The Antigravity Mapping Engine</h3>
          <button type="button" onClick={generateSample} className="mt-2 md:mt-0 text-sm text-accent-cyan hover:text-cyan-300 flex items-center gap-1 transition-colors bg-accent-cyan/10 px-3 py-1.5 rounded-lg border border-accent-cyan/20">
            <Download className="w-4 h-4" /> Download Sample
          </button>
        </div>

        {!file ? (
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-deepsea-600 rounded-2xl p-12 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-deepsea-800/50 hover:border-accent-blue/50 transition-all group relative z-10 bg-deepsea-900/30 backdrop-blur-sm"
          >
            <div className="w-16 h-16 bg-deepsea-800 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(59,130,246,0.3)] transition-all">
              <UploadCloud className="w-8 h-8 text-accent-cyan" />
            </div>
            <h4 className="text-lg font-medium text-white mb-2">Upload Database Excel</h4>
            <p className="text-sm text-gray-400 mb-6 max-w-sm">
              We extract and sanitize IDs safely. Unmapped columns like "Vendor Price" are automatically dropped.
            </p>
            <button className="btn-secondary px-6 py-2">Select File (.xlsx)</button>
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".xlsx,.xls,.csv" className="hidden" />
          </div>
        ) : (
          <div className="space-y-6 relative z-10">
            <div className="flex items-center gap-4 p-4 bg-deepsea-900/80 rounded-xl border border-deepsea-600/50 shadow-inner">
              <FileSpreadsheet className="w-8 h-8 text-emerald-400" />
              <div className="flex-1">
                <p className="text-white font-medium">{file.name}</p>
                <p className="text-xs text-emerald-500/80">{(file.size / 1024).toFixed(1)} KB • {headers.length} columns detected</p>
              </div>
              <button onClick={() => { setFile(null); setHeaders([]); }} className="text-sm text-gray-400 hover:text-white bg-deepsea-800 px-3 py-1 rounded-md transition-colors">Change</button>
            </div>

            <div className="bg-deepsea-800/40 rounded-xl p-6 border border-deepsea-700/50">
              <h4 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-accent-blue/20 text-accent-blue flex items-center justify-center text-xs">1</span>
                Map Your Variables
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { key: 'isbn', label: 'Primary ID / ISBN', required: true },
                  { key: 'title', label: 'Book Title', required: false },
                  { key: 'author', label: 'Author Name', required: false },
                  { key: 'category', label: 'Categories (Comma Separated)', required: false },
                ].map(field => (
                  <div key={field.key} className="relative">
                    <label className="label-text mb-1 flex items-center justify-between">
                      <span>{field.label} {field.required && <span className="text-red-400">*</span>}</span>
                    </label>
                    <select 
                      value={mapping[field.key]}
                      onChange={(e) => setMapping({...mapping, [field.key]: e.target.value})}
                      className="input-field appearance-none bg-deepsea-900 border-deepsea-600 focus:border-accent-blue"
                    >
                      <option value="" className="text-gray-500">-- Ignore / Do Not Map --</option>
                      {headers.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button 
                onClick={handleImport} 
                disabled={processing || !mapping.isbn} 
                className="btn-primary w-full md:w-auto px-10 py-3 text-lg relative overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="relative z-10">{processing ? 'Processing Engine...' : 'Run Surgical Import'}</span>
                {!processing && <div className="absolute inset-0 bg-blue-500 opacity-0 group-hover:opacity-20 transition-opacity"></div>}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Danger Zone */}
      <div className="glass-card p-6 md:p-8 border-red-900/30 relative overflow-hidden mt-12">
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/5 rounded-full blur-3xl -translate-y-20 translate-x-32 pointer-events-none"></div>
        <div className="flex items-start gap-4 flex-col md:flex-row border-b border-deepsea-700/50 pb-6 mb-6">
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl shrink-0">
             <Trash2 className="w-6 h-6 text-red-500" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-red-400 tracking-tight">The Big Undo (Session Rollback)</h3>
            <p className="text-gray-400 mt-1 text-sm max-w-2xl leading-relaxed">
              If an import goes wrong, use this to immediately scrub the entire batch from Firestore. This function queries the active <code className="bg-deepsea-900 px-1 py-0.5 rounded text-gray-300">uploadID</code> and deletes all associated records.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={handleUndo} 
            disabled={processing || !localStorage.getItem('latestUploadID')}
            className="btn-danger w-full md:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {processing ? 'Purging...' : 'Purge Last Session'}
          </button>
          {!localStorage.getItem('latestUploadID') && (
            <p className="text-xs text-gray-500">No active session tag.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
