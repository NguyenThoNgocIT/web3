import { useState, useEffect } from 'react';
import web3 from '../../../service/web3';
import AttendanceContract from '../../../contracts/AttendanceSystem.json';
import { useNavigate } from 'react-router-dom'; // ✅ Sửa ở đây

export default function AttendancePage() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [availableSessions, setAvailableSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate(); // ✅ Sửa ở đây

  const contractAddress = '0x534a3900f1e4058bfd514f25d7470085a5df1058';
  const contract = new web3.eth.Contract(AttendanceContract.abi, contractAddress);

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const classCount = await contract.methods.classCount().call();
        const classesData = [];
        
        for (let i = 1; i <= classCount; i++) {
          const classData = await contract.methods.classes(i).call();
          classesData.push({
            id: i,
            name: classData.className,
            sessionTimes: classData.sessionTimes
          });
        }
        
        setClasses(classesData);
      } catch (err) {
        console.error("Error fetching classes:", err);
      }
    };

    fetchClasses();
  }, []);

  const handleClassSelect = (classId) => {
    const selected = classes.find(c => c.id == classId);
    setSelectedClass(selected);
    
    const now = Math.floor(Date.now() / 1000);
    const upcomingSessions = selected.sessionTimes
      .filter(time => time >= now - 3600)
      .map(time => ({
        time,
        formattedTime: new Date(time * 1000).toLocaleString(),
        isAvailable: time <= now + 3600
      }));
    
    setAvailableSessions(upcomingSessions);
  };

  const handleAttendance = async (sessionTime) => {
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const accounts = await web3.eth.getAccounts();
      
      const alreadyAttended = await contract.methods
        .checkAttendance(selectedClass.id, sessionTime, accounts[0])
        .call();
      
      if (alreadyAttended) {
        setError('Bạn đã điểm danh buổi này rồi');
        return;
      }
      
      await contract.methods
        .markAttendance(selectedClass.id, sessionTime)
        .send({ from: accounts[0] });
      
      setSuccess(`Điểm danh thành công cho ${selectedClass.name}`);
    } catch (err) {
      console.error("Error marking attendance:", err);
      setError('Lỗi khi điểm danh: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Điểm Danh</h1>
      
      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Chọn lớp học:</label>
        <select 
          onChange={(e) => handleClassSelect(e.target.value)}
          className="w-full p-2 border rounded"
          disabled={loading}
        >
          <option value="">-- Chọn lớp --</option>
          {classes.map((classItem) => (
            <option key={classItem.id} value={classItem.id}>
              {classItem.name} (Mã lớp: {classItem.id})
            </option>
          ))}
        </select>
      </div>

      {selectedClass && (
        <div className="mb-6">
          <h3 className="text-lg font-medium mb-3">Các buổi học có thể điểm danh:</h3>
          
          {availableSessions.length === 0 ? (
            <p className="text-gray-500">Hiện không có buổi học nào để điểm danh</p>
          ) : (
            <ul className="space-y-3">
              {availableSessions.map((session, index) => (
                <li key={index} className="flex justify-between items-center p-3 border rounded">
                  <div>
                    <p className="font-medium">{session.formattedTime}</p>
                    <p className="text-sm text-gray-600">
                      {session.isAvailable ? 'Có thể điểm danh' : 'Chưa đến giờ điểm danh'}
                    </p>
                  </div>
                  <button
                    onClick={() => handleAttendance(session.time)}
                    disabled={loading || !session.isAvailable}
                    className={`px-4 py-2 rounded ${session.isAvailable 
                      ? 'bg-green-500 text-white hover:bg-green-600' 
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
                  >
                    {loading ? 'Đang xử lý...' : 'Điểm Danh'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {error && (
        <div className="p-3 bg-red-100 text-red-700 rounded mb-4">
          {error}
        </div>
      )}
      {success && (
        <div className="p-3 bg-green-100 text-green-700 rounded mb-4">
          {success}
        </div>
      )}

      <div className="mt-6">
        <button
          onClick={() => navigate('/student/history')} // ✅ Sửa ở đây
          className="text-blue-500 hover:text-blue-700"
        >
          Xem lịch sử điểm danh của tôi →
        </button>
      </div>
    </div>
  );
}
