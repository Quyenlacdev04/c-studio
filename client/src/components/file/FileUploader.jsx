import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUploadCloud, FiX, FiCheckCircle } from 'react-icons/fi';
import { fileService } from '../../services/fileService';
import { formatFileSize } from '../../utils/formatters';
import toast from 'react-hot-toast';

const FileUploader = ({ projectId, onUploaded }) => {
  const [uploads, setUploads] = useState([]);

  const uploadFile = async (file) => {
    const uid = Math.random().toString(36).slice(2);
    setUploads((prev) => [...prev, { uid, name: file.name, size: file.size, progress: 0, status: 'uploading' }]);

    try {
      const fd = new FormData();
      fd.append('file', file);
      const { data } = await fileService.upload(projectId, fd, (e) => {
        const pct = Math.round((e.loaded / e.total) * 100);
        setUploads((prev) => prev.map((u) => u.uid === uid ? { ...u, progress: pct } : u));
      });
      setUploads((prev) => prev.map((u) => u.uid === uid ? { ...u, status: 'done' } : u));
      onUploaded?.(data.file);
      setTimeout(() => setUploads((prev) => prev.filter((u) => u.uid !== uid)), 3000);
    } catch (err) {
      setUploads((prev) => prev.map((u) => u.uid === uid ? { ...u, status: 'error' } : u));
      toast.error(err.response?.data?.message || 'Upload thất bại');
    }
  };

  const onDrop = useCallback((accepted) => {
    accepted.forEach(uploadFile);
  }, [projectId]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, maxSize: 500 * 1024 * 1024,
    accept: { 'image/*': [], 'video/*': [], 'audio/*': [], 'application/pdf': [], 'application/zip': [] },
  });

  return (
    <div className="space-y-3">
      <div {...getRootProps()}
        className={`glass-card p-8 text-center cursor-pointer border-2 border-dashed transition-all ${isDragActive ? 'border-violet-400 bg-violet-500/10' : 'border-white/[0.1] hover:border-violet-500/30'}`}>
        <input {...getInputProps()} />
        <motion.div animate={{ scale: isDragActive ? 1.05 : 1 }}>
          <FiUploadCloud className="mx-auto text-4xl text-slate-500 mb-3" />
          <p className="text-slate-300 font-medium mb-1">
            {isDragActive ? 'Thả file vào đây...' : 'Kéo thả file hoặc click để chọn'}
          </p>
          <p className="text-slate-500 text-sm">Video, ảnh, audio, PDF — tối đa 500MB/file</p>
        </motion.div>
      </div>

      <AnimatePresence>
        {uploads.map((u) => (
          <motion.div key={u.uid} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="glass-card p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3 min-w-0">
                {u.status === 'done' ? <FiCheckCircle className="text-emerald-400 shrink-0" />
                  : u.status === 'error' ? <FiX className="text-red-400 shrink-0" />
                  : <div className="w-4 h-4 border-2 border-violet-500 border-t-transparent rounded-full animate-spin shrink-0" />}
                <span className="text-sm text-slate-300 truncate">{u.name}</span>
              </div>
              <span className="text-xs text-slate-500 shrink-0 ml-2">{formatFileSize(u.size)}</span>
            </div>
            {u.status === 'uploading' && (
              <div className="h-1 bg-white/[0.05] rounded-full overflow-hidden">
                <motion.div className="h-full bg-gradient-to-r from-violet-500 to-cyan-500 rounded-full"
                  animate={{ width: `${u.progress}%` }} />
              </div>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default FileUploader;
