import React from 'react';
import AttendancePage from './attendance.js';
import AttendanceHistory from './history.js';

function StudentHome() {
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    window.location.reload();
  };

  const handleCheckIn = () => {
    // TODO: Navigate to Check-in page or handle check-in logic
    alert('Chức năng điểm danh sẽ được triển khai tại đây!');
    <AttendancePage/>
     
  };

  const handleViewHistory = () => {
    // TODO: Navigate to history page or show history
    alert('Chức năng xem lịch sử điểm danh sẽ được triển khai tại đây!');
    <AttendanceHistory/>

  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-6">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md text-center">
        <h2 className="text-2xl font-semibold mb-4 text-green-600">Chào mừng sinh viên!</h2>

        <div className="flex flex-col gap-4">
          <button
            onClick={handleCheckIn}
            className="bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-lg transition duration-200"
          >
            📌 Điểm danh
          </button>

          <button
            onClick={handleViewHistory}
            className="bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg transition duration-200"
          >
            📋 Xem lịch sử điểm danh
          </button>

          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-lg transition duration-200"
          >
            🚪 Đăng xuất
          </button>
        </div>
      </div>
    </div>
  );
}

export default StudentHome;
