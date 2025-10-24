// trang ni để giáo viên xem lại lịch sử điểm danh 

import React, { useEffect, useState } from "react";
import Web3 from "../../../service/web3.js";
import contractABI from "../../../contracts/AttendanceSystem.json";

const web3 = new Web3(window.ethereum);
const contractAddress = "0x534a3900f1e4058bfd514f25d7470085a5df1058";
const contract = new web3.eth.Contract(contractABI.abi, contractAddress);

export default function AttendanceHistory() {
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState(null);
  const [students, setStudents] = useState([]);
  const [selectedSessionIndex, setSelectedSessionIndex] = useState(0);
  const [presentStudents, setPresentStudents] = useState([]);
  const [accounts, setAccounts] = useState([]);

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
    const studentList = await contract.methods.getStudentsInClass(classId).call();
    setStudents(studentList);
    setPresentStudents([]);
  };

  const handleViewAttendance = async () => {
    if (!selectedClassId || students.length === 0) return;

    const present = [];

    for (const student of students) {
      const isPresent = await contract.methods
        .attendanceRecords(selectedClassId, selectedSessionIndex, student)
        .call();
      if (isPresent) present.push(student);
    }

    setPresentStudents(present);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">📋 Lịch sử điểm danh</h1>

      <div className="mb-4">
        <label className="font-semibold">Chọn lớp:</label>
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

      {selectedClassId !== null && (
        <div className="mb-4">
          <label className="font-semibold">Chọn buổi học:</label>
          <select
            className="w-full border p-2 rounded"
            value={selectedSessionIndex}
            onChange={(e) => setSelectedSessionIndex(Number(e.target.value))}
          >
            {classes
              .find((c) => c.id === parseInt(selectedClassId))
              .sessions.map((s, i) => (
                <option key={i} value={i}>
                  Buổi {i + 1} - {new Date(s * 1000).toLocaleString()}
                </option>
              ))}
          </select>
        </div>
      )}

      <button
        onClick={handleViewAttendance}
        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
      >
        📖 Xem danh sách có mặt
      </button>

      {presentStudents.length > 0 && (
        <div className="mt-6">
          <h2 className="text-lg font-semibold mb-2">✅ Sinh viên có mặt:</h2>
          <ul className="list-disc pl-6">
            {presentStudents.map((s, i) => (
              <li key={i} className="text-gray-700">{s}</li>
            ))}
          </ul>
        </div>
      )}

      {presentStudents.length === 0 && students.length > 0 && (
        <p className="mt-6 text-gray-500">Chưa có sinh viên nào được điểm danh cho buổi này.</p>
      )}
    </div>
  );
}
