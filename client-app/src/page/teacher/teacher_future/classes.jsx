import React, { useEffect, useState } from "react";
import Web3 from "../../../service/web3";
import contractABI from "../../../contracts/AttendanceSystem.json";
import { Link, Route, Routes, useNavigate } from "react-router-dom";

const web3 = new Web3(window.ethereum);
const contractAddress = "0x534a3900f1e4058bfd514f25d7470085a5df1058";
const contract = new web3.eth.Contract(contractABI.abi, contractAddress);

function AddStudentsToClass() {
  const [classId, setClassId] = useState('');
  const [studentAddress, setStudentAddress] = useState('');
  const [students, setStudents] = useState([]);
  const [success, setSuccess] = useState('');
  const [accounts, setAccounts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    async function getAccounts() {
      const accounts = await web3.eth.requestAccounts();
      setAccounts(accounts);
    }
    getAccounts();
  }, []);

  const handleAddStudent = () => {
    if (studentAddress && !students.includes(studentAddress)) {
      setStudents([...students, studentAddress]);
      setStudentAddress('');
    }
  };

  const handleSubmit = async () => {
    try {
      await contract.methods.addStudentsToClass(classId, students).send({ from: accounts[0] });
      setSuccess('Đã thêm sinh viên vào lớp!');
      setTimeout(() => {
        setStudents([]);
        setClassId('');
        navigate('/teacher-classes');
      }, 2000);
    } catch (err) {
      console.error(err);
      alert('Có lỗi xảy ra khi thêm sinh viên');
    }
  };

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h2 className="text-xl font-bold mb-4">Thêm sinh viên vào lớp</h2>
      
      <input
        type="text"
        placeholder="ID lớp học"
        value={classId}
        onChange={(e) => setClassId(e.target.value)}
        className="border p-2 w-full mb-2"
      />

      <div className="flex gap-2 mb-2">
        <input
          type="text"
          placeholder="Địa chỉ ví sinh viên (0x...)"
          value={studentAddress}
          onChange={(e) => setStudentAddress(e.target.value)}
          className="flex-1 border p-2"
        />
        <button onClick={handleAddStudent} className="bg-blue-500 text-white px-4 py-2 rounded">
          Thêm
        </button>
      </div>

      {students.length > 0 && (
        <ul className="mb-4 list-disc pl-5">
          {students.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
      )}

      <button
        onClick={handleSubmit}
        className="bg-green-500 text-white px-6 py-2 rounded"
        disabled={!classId || students.length === 0}
      >
        Lưu danh sách sinh viên
      </button>

      {success && <p className="mt-4 text-green-600">{success}</p>}
    </div>
  );
}

function TeacherClasses() {
  const [classes, setClasses] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [studentInputs, setStudentInputs] = useState({});
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    async function fetchData() {
      const accounts = await web3.eth.requestAccounts();
      setAccounts(accounts);

      try {
        const classCount = await contract.methods.getClassCount().call();
        const teacherClasses = [];

        for (let i = 0; i < classCount; i++) {
          const classData = await contract.methods.getClassByIndex(i).call();
          if (classData.teacher.toLowerCase() === accounts[0].toLowerCase()) {
            teacherClasses.push({ id: i, ...classData });
          }
        }

        setClasses(teacherClasses);
      } catch (error) {
        console.error("Lỗi khi lấy lớp học:", error);
      }
    }

    fetchData();
  }, []);

  const handleEnroll = async (classId) => {
    const studentAddress = studentInputs[classId];
    if (!web3.utils.isAddress(studentAddress)) {
      alert("Địa chỉ ví không hợp lệ");
      return;
    }

    try {
      setEnrolling(true);
      await contract.methods
        .enrollStudent(classId, studentAddress)
        .send({ from: accounts[0] });
      alert(`✅ Đã thêm sinh viên ${studentAddress} vào lớp ${classId}`);
      setStudentInputs((prev) => ({ ...prev, [classId]: "" }));
    } catch (err) {
      console.error(err);
      alert("❌ Lỗi khi thêm sinh viên");
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Lớp học của giáo viên</h2>
      {classes.length === 0 ? (
        <p>Không có lớp học nào.</p>
      ) : (
        classes.map((classItem) => (
          <div
            key={classItem.id}
            className="border border-gray-300 p-4 mb-4 rounded-lg"
          >
            <h3 className="text-xl font-semibold mb-2">{classItem.name}</h3>
            <p className="mb-2">Mã lớp: {classItem.id}</p>
            <p className="mb-2">Giáo viên: {classItem.teacher}</p>

            <h4 className="font-medium mb-1">Danh sách buổi học:</h4>
            <ul className="list-disc list-inside mb-4">
              {classItem.sessions.map((session, index) => (
                <li key={index}>{new Date(session * 1000).toLocaleString()}</li>
              ))}
            </ul>

            {/* Thêm sinh viên */}
            <div className="mt-4">
              <Link
                to={`/teacher-classes/add-students?classId=${classItem.id}`}
                className="text-blue-600 hover:underline"
              >
                Thêm sinh viên vào lớp (theo danh sách)
              </Link>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
export default AddStudentsToClass;
