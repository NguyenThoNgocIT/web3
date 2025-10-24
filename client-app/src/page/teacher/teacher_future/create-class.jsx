import { useState } from 'react';
import web3 from '../../../service/web3';
import AttendanceContract from '../../../contracts/AttendanceSystem.json';

export default function CreateClass() {
  const [className, setClassName] = useState('');
  const [sessionTimes, setSessionTimes] = useState([]);
  const [newSessionTime, setNewSessionTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const contractAddress = '0x534a3900f1e4058bfd514f25d7470085a5df1058';
  const contract = new web3.eth.Contract(AttendanceContract.abi, contractAddress);

  const handleAddSession = () => {
    if (newSessionTime && !sessionTimes.includes(newSessionTime)) {
      setSessionTimes([...sessionTimes, newSessionTime]);
      setNewSessionTime('');
    }
  };

  const handleRemoveSession = (timeToRemove) => {
    setSessionTimes(sessionTimes.filter(time => time !== timeToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const accounts = await web3.eth.getAccounts();
      await contract.methods.createClass(className, sessionTimes).send({ from: accounts[0] });
      setSuccess(`Lớp "${className}" đã được tạo thành công!`);
      setClassName('');
      setSessionTimes([]);
    } catch (error) {
      console.error("Error creating class:", error);
      alert("Có lỗi xảy ra khi tạo lớp học");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Tạo Lớp Học Mới</h1>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Tên lớp học:</label>
          <input
            type="text"
            value={className}
            onChange={(e) => setClassName(e.target.value)}
            className="w-full p-2 border rounded"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Thêm buổi học:</label>
          <div className="flex space-x-2">
            <input
              type="datetime-local"
              value={newSessionTime}
              onChange={(e) => setNewSessionTime(e.target.value)}
              className="flex-1 p-2 border rounded"
            />
            <button
              type="button"
              onClick={handleAddSession}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
              Thêm
            </button>
          </div>
        </div>

        {sessionTimes.length > 0 && (
          <div>
            <h3 className="text-sm font-medium mb-1">Danh sách buổi học:</h3>
            <ul className="space-y-2">
              {sessionTimes.map((time, index) => (
                <li key={index} className="flex justify-between items-center p-2 bg-gray-100 rounded">
                  <span>{new Date(time).toLocaleString()}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSession(time)}
                    className="text-red-500 hover:text-red-700"
                  >
                    Xóa
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !className || sessionTimes.length === 0}
          className={`w-full py-2 px-4 rounded text-white ${loading || !className || sessionTimes.length === 0 ? 'bg-gray-400' : 'bg-green-500 hover:bg-green-600'}`}
        >
          {loading ? 'Đang xử lý...' : 'Tạo Lớp Học'}
        </button>

        {success && (
          <div className="p-3 bg-green-100 text-green-700 rounded">
            {success}
          </div>
        )}
      </form>
    </div>
  );
}
module.exports={
  CreateClass
} 