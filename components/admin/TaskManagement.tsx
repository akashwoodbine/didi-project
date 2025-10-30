import React, { useState } from 'react';
import type { Task } from '../../types';
import { EditIcon, DeleteIcon } from '../icons/Icons';

interface TaskManagementProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
}

const TaskManagement: React.FC<TaskManagementProps> = ({ tasks, setTasks }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentTask, setCurrentTask] = useState<Partial<Task> | null>(null);

  const openModal = (task: Partial<Task> | null = null) => {
    setCurrentTask(task || { title: '', assignedTo: '', status: 'To Do', dueDate: new Date().toISOString().split('T')[0] });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentTask(null);
  };
  
  const handleSave = () => {
    if (!currentTask) return;

    if (currentTask.id) {
      setTasks(tasks.map(t => t.id === currentTask.id ? currentTask as Task : t));
    } else {
      const newTask: Task = {
        ...currentTask,
        id: Date.now(),
      } as Task;
      setTasks([...tasks, newTask]);
    }
    closeModal();
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
        setTasks(tasks.filter(t => t.id !== id));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    if (!currentTask) return;
    const { name, value } = e.target;
    setCurrentTask({ ...currentTask, [name]: value });
  };

  const handleStatusChange = (taskId: number, newStatus: Task['status']) => {
    setTasks(tasks.map(task => task.id === taskId ? { ...task, status: newStatus } : task));
  };
  
  const getStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'In Progress': return 'bg-blue-200 text-blue-800';
      case 'Completed': return 'bg-green-200 text-green-800';
      case 'To Do': return 'bg-yellow-200 text-yellow-800';
      default: return 'bg-gray-200 text-gray-800';
    }
  };

  const TaskModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
        <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-md">
            <h2 className="text-2xl font-bold mb-6">{currentTask?.id ? 'Edit Task' : 'Add New Task'}</h2>
            <div className="space-y-4">
                <input name="title" value={currentTask?.title} onChange={handleChange} placeholder="Task Title" className="w-full p-2 border rounded"/>
                <textarea name="description" value={currentTask?.description} onChange={handleChange} placeholder="Description (optional)" className="w-full p-2 border rounded" rows={3}/>
                <input name="assignedTo" value={currentTask?.assignedTo} onChange={handleChange} placeholder="Assigned To" className="w-full p-2 border rounded"/>
                <input name="relatedOrderId" value={currentTask?.relatedOrderId} onChange={handleChange} placeholder="Related Order ID (optional)" className="w-full p-2 border rounded"/>
                <input name="dueDate" type="date" value={currentTask?.dueDate} onChange={handleChange} className="w-full p-2 border rounded"/>
                <select name="status" value={currentTask?.status} onChange={handleChange} className="w-full p-2 border rounded">
                    <option>To Do</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                </select>
            </div>
            <div className="flex justify-end space-x-4 mt-8">
                <button onClick={closeModal} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">Cancel</button>
                <button onClick={handleSave} className="px-4 py-2 bg-[#D9232D] text-white rounded hover:bg-red-700">Save</button>
            </div>
        </div>
    </div>
  );

  return (
    <div className="p-8">
      {isModalOpen && <TaskModal />}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Task Management</h1>
        <button onClick={() => openModal()} className="bg-[#D9232D] text-white px-4 py-2 rounded-md hover:bg-red-700">
          Add New Task
        </button>
      </div>
      <div className="bg-white shadow-md rounded-lg overflow-x-auto">
        <table className="w-full table-auto">
          <thead>
            <tr className="bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
              <th className="py-3 px-6 text-left">Task</th>
              <th className="py-3 px-6 text-left">Assigned To</th>
              <th className="py-3 px-6 text-center">Due Date</th>
              <th className="py-3 px-6 text-center">Status</th>
              <th className="py-3 px-6 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="text-gray-600 text-sm font-light">
            {tasks.map(task => (
              <tr key={task.id} className="border-b border-gray-200 hover:bg-gray-100">
                <td className="py-3 px-6 text-left whitespace-nowrap">
                    <div className="font-medium">{task.title}</div>
                    {task.relatedOrderId && <div className="text-xs text-gray-500">Order: {task.relatedOrderId}</div>}
                </td>
                <td className="py-3 px-6 text-left">{task.assignedTo}</td>
                <td className="py-3 px-6 text-center">{task.dueDate}</td>
                <td className="py-3 px-6 text-center">
                    <select 
                        value={task.status} 
                        onChange={(e) => handleStatusChange(task.id, e.target.value as Task['status'])}
                        className={`py-1 px-3 rounded-full text-xs appearance-none border-0 focus:outline-none focus:ring-2 focus:ring-gray-400 ${getStatusColor(task.status)}`}
                    >
                        <option>To Do</option>
                        <option>In Progress</option>
                        <option>Completed</option>
                    </select>
                </td>
                <td className="py-3 px-6 text-center">
                  <div className="flex item-center justify-center space-x-4">
                    <button onClick={() => openModal(task)} className="text-gray-500 hover:text-purple-500">
                      <EditIcon />
                    </button>
                    <button onClick={() => handleDelete(task.id)} className="text-gray-500 hover:text-red-500">
                      <DeleteIcon />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TaskManagement;
