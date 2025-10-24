// giáo viên sẽ điểm danh sinh viên ở trang này 
import React, { useEffect, useState } from "react";
import Web3 from "../../../service/web3";
import contractABI from "../../../contracts/AttendanceSystem.json";

const web3 = new Web3(window.ethereum);
const contractAddress = "0x534a3900f1e4058bfd514f25d7470085a5df1058";
const contract = new web3.eth.Contract(contractABI.abi, contractAddress);

export default function MarkAttendance() {
  const [classes, setClasses] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState(null);
  const [students, setStudents] = useState([]);
  const [selectedSessionIndex, setSelectedSessionIndex] = useState(0);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(false);

  // Lấy lớp học
  useEffect(() => {
    const fetchData = async () => {
      const accs = await web3.eth.requestAccounts();
      setAccounts(accs);

      const classCount = await contract.methods.getClassCount().call();
      const teacherClasses = [];

      for (let i = 0; i < classCount; i++) {
        const c = await contract.methods.getClassByIndex(i).call();
        if (c.teacher.toLowerCase() === accs[0].toLowerCase()) {
          teacherClasses.push({ id: i, ...c });
        }
      }

      setClasses(teacherClasses);
    };

    fetchData();
  }, []);

  const handleSelectClass = async (classId) => {
    setSelectedClassId(classId);
    setSelectedSessionIndex(0);
    const studentList = await contract.methods.getStudentsInClass(classId).call();
    setStudents(studentList);
    setAttendance({});
  };

  const handleChangeStatus = (studentAddress, status) => {
    setAttendance((prev) => ({
      ...prev,
      [studentAddress]: status,
    }));
  };

  const handleSubmitAttendance = async () => {
    const presentStudents = students.filter((s) => attendance[s] === "present");

    if (presentStudents.length === 0) {
      alert("Vui lòng chọn ít nhất một sinh viên có mặt.");
      return;
    }

    try {
      setLoading(true);
      await contract.methods
        .markAttendance(selectedClassId, selectedSessionIndex, presentStudents)
        .send({ from: accounts[0] });
      alert("✅ Điểm danh thành công!");
      setAttendance({});
    } catch (error) {
      console.error("Điểm danh lỗi:", error);
      alert("❌ Lỗi khi gửi điểm danh.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">🔔 Điểm danh lớp học</h1>

      {/* Chọn lớp */}
      <div className="mb-4">
        <label className="block font-semibold">Chọn lớp học:</label>
        <select
          className="w-full border p-2 rounded"
          value={selectedClassId ?? ""}
          onChange={(e) => handleSelectClass(e.target.value)}
        >
          <option value="" disabled>-- Chọn lớp --</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} (ID: {c.id})
            </option>
          ))}
        </select>
      </div>

      {/* Chọn buổi */}
      {selectedClassId !== null && (
        <div className="mb-6">
          <label className="block font-semibold">Chọn buổi học:</label>
          <select
            className="w-full border p-2 rounded"
            value={selectedSessionIndex}
            onChange={(e) => setSelectedSessionIndex(Number(e.target.value))}
          >
            {classes
              .find((c) => c.id === parseInt(selectedClassId))
              .sessions.map((session, i) => (
                <option key={i} value={i}>
                  Buổi {i + 1} - {new Date(session * 1000).toLocaleString()}
                </option>
              ))}
          </select>
        </div>
      )}

      {/* Danh sách sinh viên */}
      {students.length > 0 && (
        <div className="overflow-x-auto">
          <table className="min-w-full table-auto border border-gray-300 text-center">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2 border">STT</th>
                <th className="p-2 border">Địa chỉ ví sinh viên</th>
                <th className="p-2 border">✅ Có mặt</th>
                <th className="p-2 border">❌ Vắng</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student, index) => (
                <tr key={student} className="hover:bg-gray-50">
                  <td className="p-2 border">{index + 1}</td>
                  <td className="p-2 border text-left">{student}</td>
                  <td className="p-2 border">
                    <input
                      type="radio"
                      name={`attendance-${student}`}
                      checked={attendance[student] === "present"}
                      onChange={() => handleChangeStatus(student, "present")}
                    />
                  </td>
                  <td className="p-2 border">
                    <input
                      type="radio"
                      name={`attendance-${student}`}
                      checked={attendance[student] === "absent"}
                      onChange={() => handleChangeStatus(student, "absent")}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {students.length > 0 && (
        <div className="mt-6">
          <button
            onClick={handleSubmitAttendance}
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
          >
            {loading ? "Đang gửi..." : "Gửi điểm danh"}
          </button>
        </div>
      )}
    </div>
  );
}
