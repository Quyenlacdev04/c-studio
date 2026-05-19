import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { FiPlus, FiUser, FiCalendar, FiAlertCircle } from 'react-icons/fi';
import { taskService } from '../../services/taskService';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { formatDate, PRIORITY_LABELS } from '../../utils/formatters';
import toast from 'react-hot-toast';

const COLUMNS = [
  { id: 'todo', label: 'Cần làm', color: 'border-slate-500', dot: 'bg-slate-400' },
  { id: 'in_progress', label: 'Đang làm', color: 'border-blue-500', dot: 'bg-blue-400' },
  { id: 'review', label: 'Review', color: 'border-violet-500', dot: 'bg-violet-400' },
  { id: 'done', label: 'Hoàn thành', color: 'border-emerald-500', dot: 'bg-emerald-400' },
];

const priorityColors = {
  low: 'text-slate-400', medium: 'text-blue-400', high: 'text-orange-400', urgent: 'text-red-400'
};

const TaskCard = ({ task, index }) => (
  <Draggable draggableId={String(task.id)} index={index}>
    {(provided, snapshot) => (
      <div
        ref={provided.innerRef}
        {...provided.draggableProps}
        {...provided.dragHandleProps}
        className={`glass-card p-4 cursor-grab active:cursor-grabbing select-none transition-all ${snapshot.isDragging ? 'shadow-glow-violet scale-[1.02] rotate-1' : ''}`}
      >
        <div className="flex items-start justify-between gap-2 mb-3">
          <p className="text-sm font-medium text-slate-200 leading-snug">{task.title}</p>
          {task.priority !== 'medium' && (
            <FiAlertCircle size={15} className={`shrink-0 mt-0.5 ${priorityColors[task.priority]}`} title={PRIORITY_LABELS[task.priority]} />
          )}
        </div>
        {task.description && <p className="text-xs text-slate-500 mb-3 line-clamp-2">{task.description}</p>}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {task.assignee ? (
              <div className="flex items-center gap-1.5">
                <div className="w-5 h-5 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-[9px] font-bold text-white overflow-hidden">
                  {task.assignee.avatar_url
                    ? <img src={task.assignee.avatar_url} alt="" className="w-full h-full object-cover" />
                    : task.assignee.name?.[0]}
                </div>
                <span className="text-xs text-slate-500 truncate max-w-[80px]">{task.assignee.name}</span>
              </div>
            ) : (
              <span className="text-xs text-slate-600 flex items-center gap-1"><FiUser size={11} /> Chưa giao</span>
            )}
          </div>
          {task.due_date && (
            <span className="text-xs text-slate-600 flex items-center gap-1">
              <FiCalendar size={11} /> {formatDate(task.due_date)}
            </span>
          )}
        </div>
      </div>
    )}
  </Draggable>
);

const KanbanView = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [projectFilter, setProjectFilter] = useState('');

  useEffect(() => {
    const params = {};
    if (user?.role === 'editor') params.assigned_to = user.id;
    taskService.getAll(params).then(({ data }) => { setTasks(data.tasks); setLoading(false); }).catch(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    if (!socket) return;
    const onUpdate = (t) => setTasks((p) => p.map((tk) => tk.id === t.id ? t : tk));
    const onCreate = (t) => setTasks((p) => [t, ...p]);
    const onDelete = ({ id }) => setTasks((p) => p.filter((t) => t.id !== id));
    socket.on('task:updated', onUpdate);
    socket.on('task:created', onCreate);
    socket.on('task:deleted', onDelete);
    return () => { socket.off('task:updated', onUpdate); socket.off('task:created', onCreate); socket.off('task:deleted', onDelete); };
  }, [socket]);

  const handleDragEnd = async ({ source, destination, draggableId }) => {
    if (!destination) return;
    const newStatus = destination.droppableId;
    const taskId = parseInt(draggableId);

    setTasks((prev) => prev.map((t) => t.id === taskId ? { ...t, status: newStatus, position: destination.index } : t));

    try {
      await taskService.updateStatus(taskId, { status: newStatus, position: destination.index });
    } catch {
      toast.error('Không thể cập nhật trạng thái');
      taskService.getAll({}).then(({ data }) => setTasks(data.tasks)).catch(() => {});
    }
  };

  const getColumnTasks = (colId) => tasks.filter((t) => t.status === colId).sort((a, b) => a.position - b.position);

  const projects = [...new Set(tasks.map((t) => t.project?.id))].map((pid) => tasks.find((t) => t.project?.id === pid)?.project).filter(Boolean);

  const filteredByProject = (col) => {
    const colTasks = getColumnTasks(col);
    return projectFilter ? colTasks.filter((t) => String(t.project_id) === projectFilter) : colTasks;
  };

  return (
    <div className="flex flex-col space-y-5 animate-fade-in" style={{ minHeight: 0 }}>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Kanban Board</h2>
          <p className="text-slate-400 text-sm mt-0.5">{tasks.length} tasks tổng cộng</p>
        </div>
        {projects.length > 0 && (
          <select className="input w-52" value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)}>
            <option value="">Tất cả dự án</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </select>
        )}
      </div>

      {loading ? (
        <div className="flex gap-4">
          {COLUMNS.map((c) => <div key={c.id} className="skeleton flex-1 rounded-2xl h-96" />)}
        </div>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {COLUMNS.map((col) => {
              const colTasks = filteredByProject(col.id);
              return (
                <div key={col.id} className="kanban-column flex flex-col" style={{ minWidth: 280 }}>
                  {/* Column header */}
                  <div className={`flex items-center gap-2 px-4 py-3 bg-dark-700 rounded-t-2xl border-t-2 ${col.color} border-x border-white/[0.06]`}>
                    <div className={`w-2 h-2 rounded-full ${col.dot}`} />
                    <span className="font-semibold text-slate-200 text-sm">{col.label}</span>
                    <span className="ml-auto text-xs bg-white/[0.08] text-slate-400 px-2 py-0.5 rounded-full">{colTasks.length}</span>
                  </div>

                  {/* Droppable area — NOT overflow-auto to avoid nested scroll warning */}
                  <Droppable droppableId={col.id}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`p-3 space-y-3 border-x border-b border-white/[0.06] rounded-b-2xl transition-colors ${snapshot.isDraggingOver ? 'bg-violet-500/5 border-violet-500/20' : 'bg-dark-800'}`}
                        style={{ minHeight: 400 }}
                      >
                        {colTasks.map((task, index) => (
                          <TaskCard key={task.id} task={task} index={index} />
                        ))}
                        {provided.placeholder}
                        {colTasks.length === 0 && !snapshot.isDraggingOver && (
                          <div className="py-8 text-center text-slate-700 text-sm">
                            Kéo task vào đây
                          </div>
                        )}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
        </DragDropContext>
      )}
    </div>
  );
};

export default KanbanView;
