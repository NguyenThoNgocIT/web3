import React from 'react';
import { useNavigate } from 'react-router-dom';
import MarkAttendance from '../teacher_future/MarkAttendance.jsx'
import AddStudentsToClass from'../teacher_future/classes.jsx'
import AttendanceHistory from'../teacher_future/AttendanceHistory.jsx'
import CreateClass from'../teacher_future/create-class.jsx'
function TeacherDashboard() {
  const navigate = useNavigate();
  
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    window.location.reload();
  };

  const handleCreateClass = () => {
    <CreateClass/>
  };

  const handleAddStudents = () => {
    <AddStudentsToClass/>
  };

  const handleTakeAttendance = () => {
   <MarkAttendance/>
  };

  const handleViewHistory = () => {
    <AttendanceHistory/>

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-6">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-4xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold text-blue-600">Chào mừng giáo viên!</h2>
          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-lg transition duration-200 flex items-center"
          >
            <span className="mr-2">🚪</span> Đăng xuất
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <button
            onClick={handleCreateClass}
            className="bg-indigo-500 hover:bg-indigo-600 text-white py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center"
          >
            <span className="mr-2">➕</span> Tạo lớp mới
          </button>

          <button
            onClick={handleAddStudents}
            className="bg-green-500 hover:bg-green-600 text-white py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center"
          >
            <span className="mr-2">👥</span> Thêm danh sách sinh viên
          </button>

          <button
            onClick={handleTakeAttendance}
            className="bg-yellow-500 hover:bg-yellow-600 text-white py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center"
          >
            <span className="mr-2">📝</span> Điểm danh
          </button>

          <button
            onClick={handleViewHistory}
            className="bg-blue-500 hover:bg-blue-600 text-white py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center"
          >
            <span className="mr-2">📊</span> Xem lịch sử điểm danh
          </button>
        </div>
        </div>
      </div>
  );
}
}

export default TeacherDashboard;