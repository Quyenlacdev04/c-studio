import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiFile, FiTrash2, FiDownload, FiVideo, FiImage, FiMusic, FiEye } from 'react-icons/fi';
import { fileService } from '../../services/fileService';
import { useAuth } from '../../context/AuthContext';
import { formatFileSize, formatDateTime } from '../../utils/formatters';
import toast from 'react-hot-toast';

const FileIcon = ({ type }) => {
  const props = { size: 28 };
  if (type === 'video') return <FiVideo {...props} className="text-violet-400" />;
  if (type === 'image') return <FiImage {...props} className="text-cyan-400" />;
  if (type === 'audio') return <FiMusic {...props} className="text-emerald-400" />;
  return <FiFile {...props} className="text-slate-400" />;
};

const FilePreviewModal = ({ file, onClose }) => (
  <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
      className="glass-card p-2 max-w-4xl w-full max-h-[85vh] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <p className="text-sm font-medium text-slate-200 truncate">{file.original_name}</p>
        <button onClick={onClose} className="btn-icon ml-2"><FiEye /></button>
      </div>
      {file.file_type === 'image' && (
        <img src={file.file_url} alt={file.original_name} className="max-h-[70vh] w-full object-contain rounded-xl" />
      )}
      {file.file_type === 'video' && (
        <video src={file.file_url} controls className="w-full max-h-[70vh] rounded-xl bg-black" />
      )}
      {file.file_type === 'audio' && (
        <div className="p-8 text-center">
          <FiMusic size={60} className="mx-auto text-emerald-400 mb-4" />
          <audio src={file.file_url} controls className="w-full" />
        </div>
      )}
      {!['image', 'video', 'audio'].includes(file.file_type) && (
        <div className="p-12 text-center">
          <FiFile size={60} className="mx-auto text-slate-500 mb-4" />
          <p className="text-slate-400 mb-4">Không thể xem trước file này</p>
          <a href={file.file_url} target="_blank" rel="noreferrer" className="btn-primary">
            <FiDownload /> Tải xuống
          </a>
        </div>
      )}
    </motion.div>
  </div>
);

const FileGrid = ({ files, onDeleted }) => {
  const { user } = useAuth();
  const [preview, setPreview] = useState(null);

  const handleDelete = async (file) => {
    if (!window.confirm('Xóa file này?')) return;
    try {
      await fileService.delete(file.id);
      onDeleted?.(file.id);
      toast.success('Đã xóa file');
    } catch { toast.error('Không thể xóa file'); }
  };

  if (files.length === 0) return (
    <div className="glass-card py-12 text-center">
      <FiFile size={40} className="mx-auto mb-3 text-slate-700" />
      <p className="text-slate-500">Chưa có file nào được upload</p>
    </div>
  );

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {files.map((f) => (
          <motion.div key={f.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-3 group cursor-pointer hover:border-violet-500/20 transition-all">
            <div className="aspect-video bg-dark-600 rounded-xl flex items-center justify-center mb-3 overflow-hidden relative"
              onClick={() => setPreview(f)}>
              {f.file_type === 'image' ? (
                <img src={f.file_url} alt={f.original_name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
              ) : f.file_type === 'video' ? (
                <div className="relative w-full h-full flex items-center justify-center bg-dark-800">
                  {f.thumbnail_url
                    ? <img src={f.thumbnail_url} alt="" className="w-full h-full object-cover" />
                    : <FiVideo size={32} className="text-violet-400" />}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-10 h-10 rounded-full bg-violet-500/90 flex items-center justify-center">
                      <div className="border-4 border-transparent border-l-white ml-1" style={{ width: 0, height: 0, borderWidth: '6px 0 6px 10px' }} />
                    </div>
                  </div>
                </div>
              ) : (
                <FileIcon type={f.file_type} />
              )}
            </div>
            <p className="text-xs text-slate-300 truncate font-medium mb-1">{f.original_name}</p>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-600">{formatFileSize(f.file_size)}</span>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <a href={f.file_url} target="_blank" rel="noreferrer" className="btn-icon p-1" title="Tải xuống" onClick={(e) => e.stopPropagation()}>
                  <FiDownload size={13} />
                </a>
                {(user?.role === 'admin' || user?.id === f.uploaded_by) && (
                  <button className="btn-icon p-1 text-red-400" title="Xóa" onClick={() => handleDelete(f)}>
                    <FiTrash2 size={13} />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {preview && <FilePreviewModal file={preview} onClose={() => setPreview(null)} />}
      </AnimatePresence>
    </>
  );
};

export default FileGrid;
