import React, { useState, useEffect } from 'react';
import { create } from 'zustand';

// ============================================
// LOCALSTORAGE HELPERS
// ============================================
const KALITLARIM = 'the_suhrob_miner';

const loadFromStorage = () => {
  try {
    const data = localStorage.getItem(KALITLARIM);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error loading from localStorage:', error);
    return null;
  }
};

const saveToStorage = (data) => {
  try {
    localStorage.setItem(KALITLARIM, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
};

const getInitialData = () => {
  const saved = loadFromStorage();
  if (saved) return saved;
  
  return {
    users: [
      { id: 1, name: 'teacher', email: 'teacher@gmail.com', password: '123', role: 'teacher' },
      { id: 2, name: 'suhrob', email: 'student@gmail.com', password: '123', role: 'student', groupId: 1, totalScore: 450 },
      { id: 3, name: 'student2', email: 'student2@gmail.com', password: '123', role: 'student', groupId: 1, totalScore: 380 },
      { id: 4, name: 'student3', email: 'student3@gmail.com', password: '123', role: 'student', groupId: 2, totalScore: 420 },
      { id: 5, name: 'Ota va Ona', email: 'parent@gmail.com', password: '123', role: 'parent', childId: 2 },
      { id: 6, name: 'Admin', email: 'admin@gmail.com', password: '123', role: 'admin' },
    ],
    groups: [
      { id: 1, name: 'nF-2941', time: '10:00-12:00', days: 'Dush, Chor, Juma', teacher: 'Aziz Sharipov' },
      { id: 2, name: 'nF-2506', time: '14:00-16:00', days: 'Sesh, Pay, Shan', teacher: 'Malika Tursunova' },
      { id: 3, name: '2996', time: '16:00-18:00', days: 'Dush, Chor, Juma', teacher: 'Jamshid Aliyev' },
    ],
    homeworks: [
      { id: 1, lessonNumber: 5, title: 'Flexbox va Grid', description: 'Layout yarating', studentId: 2, groupId: 1, link: 'https://github.com/example/hw5', status: 'yuborilgan', score: null, comment: '', date: '2025-12-10' },
      { id: 2, lessonNumber: 6, title: 'Responsive Navbar', description: 'Adaptive menyu', studentId: 2, groupId: 1, link: 'https://netlify.com/example', status: 'tekshirildi', score: 85, comment: 'Yaxshi, lekin mobilda kichik xato bor', date: '2025-12-08' },
      { id: 3, lessonNumber: 5, title: 'Flexbox va Grid', description: 'Layout yarating', studentId: 3, groupId: 1, link: '', status: 'topshirmagan', score: null, comment: '', date: '2025-12-10' },
      { id: 4, lessonNumber: 7, title: 'JavaScript DOM', description: 'Interaktiv sahifa', studentId: 4, groupId: 2, link: 'https://codepen.io/example', status: 'tekshirildi', score: 92, comment: 'Ajoyib ish!', date: '2025-12-09' },
    ],
    shopItems: [
      { id: 1, name: 'telegram premium', price: 5000, image: '✅', stock: 12 },
      { id: 2, name: 'figma premium', price: 23000, image: '✅', stock: 30 },
      { id: 3, name: 'chatGPT premium', price: 5000, image: '✅', stock: 999 },
      { id: 4, name: 'claudy.ai premium', price: 7000, image: '✅', stock: 8 },
    ],
    notifications: [
      { id: 1, userId: 2, message: 'Vazifangiz tekshirildi: 85 ball', date: '2025-12-08', read: false },
      { id: 2, userId: 2, message: 'Yangi vazifa: JavaScript DOM', date: '2025-12-09', read: false },
    ]
  };
};

// ============================================
// ZUSTAND STORE
// ============================================
const useStore = create((set, get) => {
  const initialData = getInitialData();
  
  const persistAndSet = (updater) => {
    set(updater);
    const state = get();
    saveToStorage({
      users: state.users,
      groups: state.groups,
      homeworks: state.homeworks,
      shopItems: state.shopItems,
      notifications: state.notifications
    });
  };
  
  return {
    currentUser: null,
    users: initialData.users,
    groups: initialData.groups,
    homeworks: initialData.homeworks,
    shopItems: initialData.shopItems,
    notifications: initialData.notifications,
    
    login: (email, password) => {
      const user = get().users.find(u => u.email === email && u.password === password);
      if (user) {
        set({ currentUser: user });
        return true;
      }
      return false;
    },
    
    logout: () => set({ currentUser: null }),
    
    submitHomework: (homeworkData) => {
      const newHw = {
        id: get().homeworks.length + 1,
        ...homeworkData,
        studentId: get().currentUser.id,
        groupId: get().currentUser.groupId,
        status: 'yuborilgan',
        score: null,
        comment: '',
        date: new Date().toISOString().split('T')[0]
      };
      persistAndSet(state => ({ homeworks: [...state.homeworks, newHw] }));
    },
    
    gradeHomework: (hwId, score, status, comment) => {
      persistAndSet(state => ({
        homeworks: state.homeworks.map(hw => 
          hw.id === hwId ? { ...hw, score, status, comment } : hw
        )
      }));
      
      const hw = get().homeworks.find(h => h.id === hwId);
      if (hw && score) {
        persistAndSet(state => ({
          users: state.users.map(u => 
            u.id === hw.studentId ? { ...u, totalScore: (u.totalScore || 0) + score } : u
          )
        }));
      }
    },
    
    addGroup: (groupData) => {
      const newGroup = { id: get().groups.length + 1, ...groupData };
      persistAndSet(state => ({ groups: [...state.groups, newGroup] }));
    },
    
    deleteGroup: (groupId) => {
      persistAndSet(state => ({ groups: state.groups.filter(g => g.id !== groupId) }));
    },
    
    addUser: (userData) => {
      const newUser = { 
        id: get().users.length + 1, 
        totalScore: 0,
        ...userData 
      };
      persistAndSet(state => ({ users: [...state.users, newUser] }));
    },
    
    deleteUser: (userId) => {
      persistAndSet(state => ({ users: state.users.filter(u => u.id !== userId) }));
    },
    
    editUser: (userId, userData) => {
      persistAndSet(state => ({
        users: state.users.map(u => u.id === userId ? { ...u, ...userData } : u)
      }));
    },
    
    buyShopItem: (itemId, userId) => {
      const item = get().shopItems.find(i => i.id === itemId);
      const user = get().users.find(u => u.id === userId);
      
      if (item && user && user.totalScore >= item.price) {
        persistAndSet(state => ({
          users: state.users.map(u => 
            u.id === userId ? { ...u, totalScore: u.totalScore - item.price } : u
          )
        }));
        return true;
      }
      return false;
    }
  };
});

// ============================================
// SHARED COMPONENTS
// ============================================

const Navbar = ({ onLogout }) => {
  const { currentUser, notifications } = useStore();
  
  const unreadCount = notifications.filter(n => n.userId === currentUser?.id && !n.read).length;
  
  const getRoleText = (role) => {
    const roles = {
      teacher: 'O\'qituvchi',
      student: 'O\'quvchi',
      parent: 'Ota-ona',
      admin: 'Admin'
    };
    return roles[role];
  };
  
  return (
    <div className="navbar bg-gradient-to-r from-primary to-secondary text-primary-content shadow-xl">
      <div className="flex-1">
        <a className="btn btn-ghost text-xl hover:scale-105 transition-transform">
          📚 Homework Control
        </a>
      </div>
      <div className="flex-none gap-2">
        <div className="badge badge-accent badge-lg">{getRoleText(currentUser?.role)}</div>
        
        {currentUser?.role === 'student' && (
          <div className="badge badge-warning badge-lg">
            💰 {currentUser.totalScore || 0} ball
          </div>
        )}
        
        <div className="dropdown dropdown-end">
          <label tabIndex={0} className="btn btn-ghost btn-circle">
            <div className="indicator">
              <span className="text-2xl">🔔</span>
              {unreadCount > 0 && (
                <span className="badge badge-sm badge-error indicator-item">{unreadCount}</span>
              )}
            </div>
          </label>
        </div>
        
        <div className="dropdown dropdown-end">
          <label tabIndex={0} className="btn btn-ghost btn-circle avatar">
            <div className="w-10 rounded-full bg-base-100 text-primary flex items-center justify-center font-bold">
              {currentUser?.name?.charAt(0).toUpperCase()}
            </div>
          </label>
          <ul tabIndex={0} className="mt-3 p-2 shadow menu dropdown-content bg-base-100 rounded-box w-52 text-base-content">
            <li className="menu-title">
              <span className="text-primary font-bold">{currentUser?.name}</span>
            </li>
            <li><a>⚙️ Sozlamalar</a></li>
            <li><button onClick={onLogout}>🚪 Chiqish</button></li>
          </ul>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, description, color = 'primary' }) => (
  <div className="stats shadow hover:shadow-xl transition-shadow">
    <div className="stat">
      <div className="stat-figure text-4xl">{icon}</div>
      <div className="stat-title">{title}</div>
      <div className={`stat-value text-${color}`}>{value}</div>
      {description && <div className="stat-desc">{description}</div>}
    </div>
  </div>
);

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  
  return (
    <div className="modal modal-open">
      <div className="modal-box max-w-2xl">
        <h3 className="font-bold text-lg mb-4">{title}</h3>
        {children}
      </div>
      <div className="modal-backdrop" onClick={onClose}></div>
    </div>
  );
};

// ============================================
// LOGIN COMPONENT
// ============================================
const Login = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useStore();
  
  const handleSubmit = (e) => {
    e.preventDefault();
    if (login(email, password)) {
      onLogin();
    } else {
      setError('Email yoki parol xato!');
      setTimeout(() => setError(''), 3000);
    }
  };
  
  const quickLogin = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-secondary to-accent flex items-center justify-center p-4">
      <div className="card w-full max-w-md bg-base-100 shadow-2xl">
        <div className="card-body">
          <div className="text-center mb-4">
            <h2 className="text-3xl font-bold text-primary">Homework Control</h2>
          </div>
          
          {error && (
            <div className="alert alert-error shadow-lg animate-pulse">
              <span>{error}</span>
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold">Email</span>
              </label>
              <input 
                type="email" 
                placeholder="example@gmail.com" 
                className="input input-bordered input-primary" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            
            <div className="form-control mt-4">
              <label className="label">
                <span className="label-text font-semibold">Parol</span>
              </label>
              <input 
                type="password" 
                placeholder="••••••" 
                className="input input-bordered input-primary" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            
            <div className="form-control mt-6">
              <button type="submit" className="btn btn-primary">
                Kirish →
              </button>
            </div>
          </form>
          
          
          <div className="grid grid-cols-2 gap-2">

          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================
// TEACHER COMPONENTS
// ============================================
const TeacherDashboard = () => {
  const { homeworks } = useStore();
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [selectedHomework, setSelectedHomework] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  
  const newHomeworks = homeworks.filter(hw => hw.status === 'yuborilgan');
  
  return (
    <div className="p-4 space-y-6">
      <div className="flex gap-2 overflow-x-auto pb-2">
        {['overview', 'groups', 'homeworks', 'rating'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`btn btn-sm ${activeTab === tab ? 'btn-primary' : 'btn-ghost'}`}
          >
            {tab === 'overview' && '📊 Umumiy'}
            {tab === 'groups' && '📚 Guruhlar'}
            {tab === 'homeworks' && `🆕 Vazifalar (${newHomeworks.length})`}
            {tab === 'rating' && '🏆 Reyting'}
          </button>
        ))}
      </div>
      
      {activeTab === 'overview' && <TeacherOverview />}
      {activeTab === 'groups' && <TeacherGroups onSelectGroup={(id) => { setSelectedGroup(id); setActiveTab('students'); }} />}
      {activeTab === 'students' && <TeacherStudents groupId={selectedGroup} onBack={() => setActiveTab('groups')} />}
      {activeTab === 'homeworks' && <TeacherHomeworks onGrade={setSelectedHomework} />}
      {activeTab === 'rating' && <TeacherRating />}
      
      {selectedHomework && (
        <GradingModal 
          homework={selectedHomework} 
          onClose={() => setSelectedHomework(null)}
        />
      )}
    </div>
  );
};

const TeacherOverview = () => {
  const { homeworks, users } = useStore();
  
  const totalHomeworks = homeworks.length;
  const checkedHomeworks = homeworks.filter(h => h.status === 'tekshirildi').length;
  const pendingHomeworks = homeworks.filter(h => h.status === 'yuborilgan').length;
  const students = users.filter(u => u.role === 'student').length;
  
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Jami vazifalar" value={totalHomeworks} icon="📝" color="primary" />
        <StatCard title="Tekshirilgan" value={checkedHomeworks} icon="✅" color="success" />
        <StatCard title="Kutilmoqda" value={pendingHomeworks} icon="⏳" color="warning" />
        <StatCard title="O'quvchilar" value={students} icon="👥" color="info" />
      </div>
      

    </div>
  );
};

const TeacherGroups = ({ onSelectGroup }) => {
  const { groups, users } = useStore();
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {groups.map(group => {
        const studentsCount = users.filter(u => u.role === 'student' && u.groupId === group.id).length;
        
        return (
          <div key={group.id} className="card bg-base-100 shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1">
            <div className="card-body">
              <h2 className="card-title text-primary text-2xl">{group.name}</h2>
              <div className="space-y-2">
                <p className="text-sm flex items-center gap-2">
                  <span>🕐</span>
                  <span>{group.time}</span>
                </p>
                <p className="text-sm flex items-center gap-2">
                  <span>📅</span>
                  <span>{group.days}</span>
                </p>
                <p className="text-sm flex items-center gap-2">
                  <span>👨‍🏫</span>
                  <span>{group.teacher}</span>
                </p>
                <p className="text-sm flex items-center gap-2">
                  <span>👥</span>
                  <span className="font-bold">{studentsCount} o'quvchi</span>
                </p>
              </div>
              <div className="card-actions justify-end mt-4">
                <button 
                  className="btn btn-primary btn-sm"
                  onClick={() => onSelectGroup(group.id)}
                >
                  Ko'rish →
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const TeacherStudents = ({ groupId, onBack }) => {
  const { homeworks, users, groups } = useStore();
  
  const group = groups.find(g => g.id === groupId);
  const groupHomeworks = homeworks.filter(hw => hw.groupId === groupId);
  
  const getStatusColor = (status) => {
    const colors = {
      'topshirmagan': 'badge-error',
      'yuborilgan': 'badge-info',
      'tekshirildi': 'badge-success',
      'qayta_ishlasin': 'badge-warning'
    };
    return colors[status] || 'badge-ghost';
  };
  
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <button className="btn btn-ghost btn-sm" onClick={onBack}>
          ← Orqaga
        </button>
        <h2 className="text-2xl font-bold">{group?.name} guruhi</h2>
      </div>
      
      <div className="overflow-x-auto">
        <table className="table table-zebra">
          <thead>
            <tr>
              <th>O'quvchi</th>
              <th>Dars</th>
              <th>Link</th>
              <th>Status</th>
              <th>Ball</th>
            </tr>
          </thead>
          <tbody>
            {groupHomeworks.map(hw => {
              const student = users.find(u => u.id === hw.studentId);
              
              return (
                <tr key={hw.id}>
                  <td className="font-semibold">{student?.name}</td>
                  <td>{hw.lessonNumber}-dars</td>
                  <td>
                    {hw.link ? (
                      <a href={hw.link} target="_blank" rel="noopener noreferrer" className="link link-primary">
                        Ochish
                      </a>
                    ) : (
                      <span className="text-error">Topshirmagan</span>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${getStatusColor(hw.status)}`}>
                      {hw.status}
                    </span>
                  </td>
                  <td className="font-bold">{hw.score || '-'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const TeacherHomeworks = ({ onGrade }) => {
  const { homeworks, users, groups } = useStore();
  
  const newHomeworks = homeworks.filter(hw => hw.status === 'yuborilgan');
  
  const getStatusColor = (status) => {
    const colors = {
      'topshirmagan': 'badge-error',
      'yuborilgan': 'badge-info',
      'tekshirildi': 'badge-success',
      'qayta_ishlasin': 'badge-warning'
    };
    return colors[status] || 'badge-ghost';
  };
  
  return (
    <div className="space-y-4">
      {newHomeworks.length === 0 ? (
        <div className="alert alert-info">
          <span>Barcha vazifalar tekshirilgan!</span>
        </div>
      ) : (
        newHomeworks.map(hw => {
          const student = users.find(u => u.id === hw.studentId);
          const group = groups.find(g => g.id === hw.groupId);
          
          return (
            <div key={hw.id} className="card bg-base-100 shadow-xl">
              <div className="card-body">
                <div className="flex justify-between items-start flex-wrap gap-4">
                  <div className="space-y-2">
                    <h3 className="card-title text-xl">{student?.name}</h3>
                    <p className="text-sm opacity-70">Guruh: {group?.name}</p>
                    <p className="text-sm opacity-70">Dars: {hw.lessonNumber} - {hw.title}</p>
                    <p className="text-sm opacity-70">Sana: {hw.date}</p>
                  </div>
                  <span className={`badge ${getStatusColor(hw.status)} badge-lg`}>
                    {hw.status}
                  </span>
                </div>
                
                <div className="card-actions justify-end mt-4">
                  <a 
                    href={hw.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-sm"
                  >
                    🔗 Linkni ochish
                  </a>
                  <button 
                    className="btn btn-primary btn-sm"
                    onClick={() => onGrade(hw)}
                  >
                    ✅ Tekshirish
                  </button>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};

const TeacherRating = () => {
  const { users, groups } = useStore();
  
  const students = users.filter(u => u.role === 'student');
  const sortedStudents = [...students].sort((a, b) => (b.totalScore || 0) - (a.totalScore || 0));
  
  return (
    <div className="overflow-x-auto">
      <table className="table table-zebra">
        <thead>
          <tr>
            <th>O'rin</th>
            <th>O'quvchi</th>
            <th>Guruh</th>
            <th>Jami Ball</th>
          </tr>
        </thead>
        <tbody>
          {sortedStudents.map((student, idx) => {
            const group = groups.find(g => g.id === student.groupId);
            
            return (
              <tr key={student.id}>
                <td>
                  <span className={`badge badge-lg ${idx < 3 ? 'badge-warning' : 'badge-ghost'}`}>
                    {idx === 0 && '🥇'}
                    {idx === 1 && '🥈'}
                    {idx === 2 && '🥉'}
                    {idx > 2 && `#${idx + 1}`}
                  </span>
                </td>
                <td className="font-bold">{student.name}</td>
                <td>{group?.name}</td>
                <td className="text-primary text-xl font-bold">{student.totalScore || 0}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

const GradingModal = ({ homework, onClose }) => {
  const { users, gradeHomework } = useStore();
  const [score, setScore] = useState('');
  const [status, setStatus] = useState('tekshirildi');
  const [comment, setComment] = useState('');
  
  const student = users.find(u => u.id === homework.studentId);
  
  const handleSubmit = () => {
    const scoreNum = parseInt(score);
    if (scoreNum >= 0 && scoreNum <= 100) {
      gradeHomework(homework.id, scoreNum, status, comment);
      onClose();
    }
  };
  
  return (
    <Modal isOpen={true} onClose={onClose} title="✅ Vazifani tekshirish">
      <div className="space-y-4">
        <div className="bg-base-200 p-4 rounded-lg space-y-2">
          <p><strong>O'quvchi:</strong> {student?.name}</p>
          <p><strong>Dars:</strong> {homework.lessonNumber} - {homework.title}</p>
          <p><strong>Link:</strong> <a href={homework.link} target="_blank" rel="noopener noreferrer" className="link link-primary">Ochish</a></p>
        </div>
        
        <div className="form-control">
          <label className="label">
            <span className="label-text font-semibold">Ball (0-100)</span>
          </label>
          <input 
            type="number" 
            min="0" 
            max="100" 
            className="input input-bordered input-primary"
            value={score}
            onChange={(e) => setScore(e.target.value)}
            placeholder="85"
          />
        </div>
        
        <div className="form-control">
          <label className="label">
            <span className="label-text font-semibold">Status</span>
          </label>
          <select 
            className="select select-bordered select-primary"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="tekshirildi">✅ Tekshirildi</option>
            <option value="qayta_ishlasin">🔄 Qayta ishlasin</option>
          </select>
        </div>
        
        <div className="form-control">
          <label className="label">
            <span className="label-text font-semibold">Izoh</span>
          </label>
          <textarea 
            className="textarea textarea-bordered textarea-primary h-24" 
            placeholder="Vazifa haqida fikr va maslahatlar..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          ></textarea>
        </div>
        
        <div className="flex gap-2 justify-end">
          <button className="btn btn-ghost" onClick={onClose}>
            Bekor qilish
          </button>
          <button className="btn btn-primary" onClick={handleSubmit}>
            💾 Saqlash
          </button>
        </div>
      </div>
    </Modal>
  );
};

// ============================================
// STUDENT COMPONENTS
// ============================================
const StudentDashboard = () => {
  const [activeTab, setActiveTab] = useState('homeworks');
  
  return (
    <div className="p-4 space-y-6">
      <div className="flex gap-2 overflow-x-auto pb-2">
        {['homeworks', 'rating', 'shop'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`btn btn-sm ${activeTab === tab ? 'btn-primary' : 'btn-ghost'}`}
          >
            {tab === 'homeworks' && '📝 Vazifalar'}
            {tab === 'rating' && '🏆 Reyting'}
            {tab === 'shop' && '🛍️ Shop'}
          </button>
        ))}
      </div>
      
      {activeTab === 'homeworks' && <StudentHomeworks />}
      {activeTab === 'rating' && <StudentRating />}
      {activeTab === 'shop' && <StudentShop />}
    </div>
  );
};

const StudentHomeworks = () => {
  const { currentUser, homeworks, submitHomework } = useStore();
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  
  const myHomeworks = homeworks.filter(hw => hw.studentId === currentUser.id);
  
  const getStatusColor = (status) => {
    const colors = {
      'topshirmagan': 'badge-error',
      'yuborilgan': 'badge-info',
      'tekshirildi': 'badge-success',
      'qayta_ishlasin': 'badge-warning'
    };
    return colors[status] || 'badge-ghost';
  };
  
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Mening vazifalarim</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowSubmitModal(true)}
        >
          + Vazifa yuborish
        </button>
      </div>
      
      <div className="grid gap-4">
        {myHomeworks.map(hw => (
          <div key={hw.id} className="card bg-base-100 shadow-xl">
            <div className="card-body">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="card-title">{hw.lessonNumber}-dars: {hw.title}</h3>
                  <p className="text-sm opacity-70">{hw.description}</p>
                  <p className="text-sm mt-2">📅 {hw.date}</p>
                </div>
                <span className={`badge ${getStatusColor(hw.status)}`}>
                  {hw.status}
                </span>
              </div>
              
              {hw.link && (
                <div className="mt-2">
                  <p className="text-sm">🔗 Link: <a href={hw.link} target="_blank" rel="noopener noreferrer" className="link link-primary">{hw.link}</a></p>
                </div>
              )}
              
              {hw.score !== null && (
                <div className="alert alert-success mt-4">
                  <div>
                    <span className="font-bold">Ball: {hw.score}/100</span>
                    {hw.comment && <p className="text-sm mt-1">💬 {hw.comment}</p>}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      
      {showSubmitModal && (
        <Modal isOpen={true} onClose={() => setShowSubmitModal(false)} title="Vazifa yuborish">
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            submitHomework({
              lessonNumber: parseInt(formData.get('lesson')),
              title: formData.get('title'),
              description: formData.get('description') || '',
              link: formData.get('link')
            });
            setShowSubmitModal(false);
            e.target.reset();
          }}>
            <div className="space-y-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Dars raqami</span>
                </label>
                <input 
                  type="number" 
                  name="lesson"
                  min="1"
                  className="input input-bordered"
                  required
                />
              </div>
              
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Vazifa nomi</span>
                </label>
                <input 
                  type="text" 
                  name="title"
                  className="input input-bordered"
                  placeholder="Masalan: Flexbox Layout"
                  required
                />
              </div>
              
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Link (GitHub, Netlify, CodeSandbox)</span>
                </label>
                <input 
                  type="url" 
                  name="link"
                  className="input input-bordered"
                  placeholder="https://..."
                  required
                />
              </div>
              
              <div className="flex gap-2 justify-end">
                <button 
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setShowSubmitModal(false)}
                >
                  Bekor qilish
                </button>
                <button type="submit" className="btn btn-primary">
                  Yuborish
                </button>
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

const StudentRating = () => {
  const { currentUser, users } = useStore();
  
  const students = users.filter(u => u.role === 'student' && u.groupId === currentUser.groupId);
  const sortedStudents = [...students].sort((a, b) => (b.totalScore || 0) - (a.totalScore || 0));
  const myPosition = sortedStudents.findIndex(s => s.id === currentUser.id) + 1;
  
  return (
    <div>
      <div className="stats shadow mb-6 w-full">
        <div className="stat">
          <div className="stat-title">Mening ballarim</div>
          <div className="stat-value text-primary">{currentUser.totalScore || 0}</div>
          <div className="stat-desc">Guruhda {myPosition}-o'rinda</div>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="table table-zebra">
          <thead>
            <tr>
              <th>O'rin</th>
              <th>O'quvchi</th>
              <th>Ball</th>
            </tr>
          </thead>
          <tbody>
            {sortedStudents.map((student, idx) => (
              <tr key={student.id} className={student.id === currentUser.id ? 'bg-primary/20' : ''}>
                <td>
                  <span className={`badge ${idx < 3 ? 'badge-warning' : 'badge-ghost'}`}>
                    {idx + 1}
                  </span>
                </td>
                <td>
                  {student.name}
                  {student.id === currentUser.id && ' (Siz)'}
                </td>
                <td className="font-bold">{student.totalScore || 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const StudentShop = () => {
  const { currentUser, users, shopItems, buyShopItem } = useStore();
  
  const isTopStudent = users
    .filter(u => u.role === 'student')
    .sort((a, b) => (b.totalScore || 0) - (a.totalScore || 0))
    .slice(0, 5)
    .some(u => u.id === currentUser.id);
  
  return (
    <div>
      {!isTopStudent ? (
        <div className="alert alert-warning mb-6">
          <span>Shop faqat TOP 5 talabalar uchun ochiq. Ko'proq ball yig'ing! 💪</span>
        </div>
      ) : (
        <div className="alert alert-success mb-6">
          <span>🎉 Tabriklaymiz! Siz TOP 5 dasiz. Shop ochiq!</span>
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {shopItems.map(item => (
          <div key={item.id} className="card bg-base-100 shadow-xl">
            <div className="card-body items-center text-center">
              <div className="text-6xl mb-4">{item.image}</div>
              <h2 className="card-title">{item.name}</h2>
              <p className="text-xl font-bold text-primary">{item.price} ball</p>
              <p className="text-sm opacity-70">Omborda: {item.stock} ta</p>
              <div className="card-actions">
                <button 
                  className="btn btn-primary btn-sm"
                  disabled={!isTopStudent || (currentUser.totalScore || 0) < item.price}
                  onClick={() => {
                    if (buyShopItem(item.id, currentUser.id)) {
                      alert('Xarid muvaffaqiyatli!');
                    }
                  }}
                >
                  Sotib olish
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================
// PARENT COMPONENT
// ============================================
const ParentDashboard = () => {
  const { currentUser, users, homeworks, groups } = useStore();
  const child = users.find(u => u.id === currentUser.childId);
  const childHomeworks = homeworks.filter(hw => hw.studentId === child?.id);
  const childGroup = groups.find(g => g.id === child?.groupId);
  
  const getStatusColor = (status) => {
    const colors = {
      'topshirmagan': 'badge-error',
      'yuborilgan': 'badge-info',
      'tekshirildi': 'badge-success',
      'qayta_ishlasin': 'badge-warning'
    };
    return colors[status] || 'badge-ghost';
  };
  
  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-6">👨‍👩‍👧 Farzand natijalari</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <StatCard 
          title="Farzand" 
          value={child?.name || '-'} 
          icon="👤" 
          description={`Guruh: ${childGroup?.name || '-'}`}
        />
        
        <StatCard 
          title="Jami Ball" 
          value={child?.totalScore || 0} 
          icon="💰" 
          color="primary"
        />
        
        <StatCard 
          title="Vazifalar" 
          value={childHomeworks.length} 
          icon="📝" 
          description={`${childHomeworks.filter(h => h.status === 'tekshirildi').length} tekshirildi`}
        />
      </div>
      
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h3 className="card-title">Vazifalar tarixi</h3>
          
          <div className="overflow-x-auto">
            <table className="table table-zebra">
              <thead>
                <tr>
                  <th>Dars</th>
                  <th>Vazifa</th>
                  <th>Sana</th>
                  <th>Status</th>
                  <th>Ball</th>
                  <th>Komentar</th>
                </tr>
              </thead>
              <tbody>
                {childHomeworks.map(hw => (
                  <tr key={hw.id}>
                    <td>{hw.lessonNumber}</td>
                    <td>{hw.title}</td>
                    <td>{hw.date}</td>
                    <td>
                      <span className={`badge ${getStatusColor(hw.status)}`}>
                        {hw.status}
                      </span>
                    </td>
                    <td className="font-bold">{hw.score || '-'}</td>
                    <td className="text-sm">{hw.comment || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      
      <div className="alert alert-info mt-6">
        <span>💡 Farzandingiz bilan muntazam gaplashing va qo'llab-quvvatlang!</span>
      </div>
    </div>
  );
};

// ============================================
// ADMIN COMPONENTS
// ============================================
const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('stats');
  
  return (
    <div className="p-4 space-y-6">
      <div className="flex gap-2 overflow-x-auto pb-2">
        {['stats', 'groups', 'students', 'teachers', 'users'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`btn btn-sm ${activeTab === tab ? 'btn-primary' : 'btn-ghost'}`}
          >
            {tab === 'stats' && '📊 Statistika'}
            {tab === 'groups' && '📚 Guruhlar'}
            {tab === 'students' && '👥 O\'quvchilar'}
            {tab === 'teachers' && '👨‍🏫 O\'qituvchilar'}
            {tab === 'users' && '🔧 Foydalanuvchilar'}
          </button>
        ))}
      </div>
      
      {activeTab === 'stats' && <AdminStatistics />}
      {activeTab === 'groups' && <AdminGroups />}
      {activeTab === 'students' && <AdminStudents />}
      {activeTab === 'teachers' && <AdminTeachers />}
      {activeTab === 'users' && <AdminUsers />}
    </div>
  );
};

const AdminStatistics = () => {
  const { groups, users, homeworks } = useStore();
  
  const totalStudents = users.filter(u => u.role === 'student').length;
  const totalHomeworks = homeworks.length;
  const checkedHomeworks = homeworks.filter(h => h.status === 'tekshirildi').length;
  
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Statistika</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Guruhlar" value={groups.length} icon="📚" color="primary" />
        <StatCard title="O'quvchilar" value={totalStudents} icon="👥" color="secondary" />
        <StatCard title="Vazifalar" value={totalHomeworks} icon="📝" />
        <StatCard title="Tekshirilgan" value={checkedHomeworks} icon="✅" color="success" />
      </div>
    </div>
  );
};

const AdminGroups = () => {
  const { groups, users, addGroup, deleteGroup } = useStore();
  const [showAddModal, setShowAddModal] = useState(false);
  
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Guruhlar boshqaruvi</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowAddModal(true)}
        >
          + Yangi guruh
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {groups.map(group => {
          const studentsCount = users.filter(u => u.role === 'student' && u.groupId === group.id).length;
          
          return (
            <div key={group.id} className="card bg-base-100 shadow-xl">
              <div className="card-body">
                <h2 className="card-title">{group.name}</h2>
                <p className="text-sm">🕐 {group.time}</p>
                <p className="text-sm">📅 {group.days}</p>
                <p className="text-sm">👥 {studentsCount} o'quvchi</p>
                
                <div className="card-actions justify-end mt-4">
                  <button 
                    className="btn btn-error btn-sm"
                    onClick={() => {
                      if (confirm(`${group.name} guruhini o'chirmoqchimisiz?`)) {
                        deleteGroup(group.id);
                      }
                    }}
                  >
                    O'chirish
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      {showAddModal && (
        <Modal isOpen={true} onClose={() => setShowAddModal(false)} title="Yangi guruh qo'shish">
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            addGroup({
              name: formData.get('name'),
              time: formData.get('time'),
              days: formData.get('days'),
              teacher: formData.get('teacher')
            });
            setShowAddModal(false);
            e.target.reset();
          }}>
            <div className="space-y-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Guruh nomi</span>
                </label>
                <input 
                  type="text" 
                  name="name"
                  className="input input-bordered"
                  placeholder="nF-2941"
                  required
                />
              </div>
              
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Dars vaqti</span>
                </label>
                <input 
                  type="text" 
                  name="time"
                  className="input input-bordered"
                  placeholder="10:00-12:00"
                  required
                />
              </div>
              
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Dars kunlari</span>
                </label>
                <input 
                  type="text" 
                  name="days"
                  className="input input-bordered"
                  placeholder="Dush, Chor, Juma"
                  required
                />
              </div>
              
              <div className="form-control">
                <label className="label">
                  <span className="label-text">O'qituvchi</span>
                </label>
                <input 
                  type="text" 
                  name="teacher"
                  className="input input-bordered"
                  placeholder="Aziz Sharipov"
                  required
                />
              </div>
              
              <div className="flex gap-2 justify-end">
                <button 
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setShowAddModal(false)}
                >
                  Bekor qilish
                </button>
                <button type="submit" className="btn btn-primary">
                  Qo'shish
                </button>
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

const AdminStudents = () => {
  const { users, groups, deleteUser, addUser, editUser } = useStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">O'quvchilar boshqaruvi</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowAddModal(true)}
        >
          + Yangi o'quvchi
        </button>
      </div>
      
      <div className="overflow-x-auto">
        <table className="table table-zebra">
          <thead>
            <tr>
              <th>Ism</th>
              <th>Email</th>
              <th>Guruh</th>
              <th>Ball</th>
              <th>Amallar</th>
            </tr>
          </thead>
          <tbody>
            {users.filter(u => u.role === 'student').map(user => {
              const group = groups.find(g => g.id === user.groupId);
              
              return (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{group?.name || 'Yo\'q'}</td>
                  <td className="font-bold">{user.totalScore || 0}</td>
                  <td>
                    <div className="flex gap-2">
                      <button 
                        className="btn btn-sm btn-warning"
                        onClick={() => setEditingUser(user)}
                      >
                        ✏️
                      </button>
                      <button 
                        className="btn btn-sm btn-error"
                        onClick={() => {
                          if (confirm(`${user.name}ni o'chirmoqchimisiz?`)) {
                            deleteUser(user.id);
                          }
                        }}
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      
      {showAddModal && (
        <Modal isOpen={true} onClose={() => setShowAddModal(false)} title="Yangi o'quvchi qo'shish">
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            addUser({
              name: formData.get('name'),
              email: formData.get('email'),
              password: formData.get('password'),
              role: 'student',
              groupId: parseInt(formData.get('groupId'))
            });
            setShowAddModal(false);
            e.target.reset();
          }}>
            <div className="space-y-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Ism</span>
                </label>
                <input 
                  type="text" 
                  name="name"
                  className="input input-bordered"
                  placeholder="Abdulloh"
                  required
                />
              </div>
              
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Email</span>
                </label>
                <input 
                  type="email" 
                  name="email"
                  className="input input-bordered"
                  placeholder="student@gmail.com"
                  required
                />
              </div>
              
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Parol</span>
                </label>
                <input 
                  type="password" 
                  name="password"
                  className="input input-bordered"
                  placeholder="••••••"
                  required
                />
              </div>
              
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Guruh</span>
                </label>
                <select 
                  name="groupId"
                  className="select select-bordered"
                  required
                >
                  <option value="">Tanlang</option>
                  {groups.map(g => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>
              
              <div className="flex gap-2 justify-end">
                <button 
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setShowAddModal(false)}
                >
                  Bekor qilish
                </button>
                <button type="submit" className="btn btn-primary">
                  Qo'shish
                </button>
              </div>
            </div>
          </form>
        </Modal>
      )}
      
      {editingUser && (
        <Modal isOpen={true} onClose={() => setEditingUser(null)} title="O'quvchini tahrirlash">
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            editUser(editingUser.id, {
              name: formData.get('name'),
              email: formData.get('email'),
              groupId: parseInt(formData.get('groupId')),
              password: formData.get('password') || editingUser.password
            });
            setEditingUser(null);
          }}>
            <div className="space-y-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Ism</span>
                </label>
                <input 
                  type="text" 
                  name="name"
                  className="input input-bordered"
                  defaultValue={editingUser.name}
                  required
                />
              </div>
              
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Email</span>
                </label>
                <input 
                  type="email" 
                  name="email"
                  className="input input-bordered"
                  defaultValue={editingUser.email}
                  required
                />
              </div>
              
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Yangi parol (bo'sh qoldirish mumkin)</span>
                </label>
                <input 
                  type="password" 
                  name="password"
                  className="input input-bordered"
                  placeholder="••••••"
                />
              </div>
              
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Guruh</span>
                </label>
                <select 
                  name="groupId"
                  className="select select-bordered"
                  defaultValue={editingUser.groupId}
                  required
                >
                  {groups.map(g => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>
              
              <div className="flex gap-2 justify-end">
                <button 
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setEditingUser(null)}
                >
                  Bekor qilish
                </button>
                <button type="submit" className="btn btn-primary">
                  Saqlash
                </button>
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

const AdminTeachers = () => {
  const { users, deleteUser, addUser, editUser } = useStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">O'qituvchilar boshqaruvi</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowAddModal(true)}
        >
          + Yangi o'qituvchi
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.filter(u => u.role === 'teacher').map(teacher => (
          <div key={teacher.id} className="card bg-base-100 shadow-xl">
            <div className="card-body">
              <h2 className="card-title">👨‍🏫 {teacher.name}</h2>
              <p className="text-sm opacity-70">📧 {teacher.email}</p>
              
              <div className="card-actions justify-end mt-4">
                <button 
                  className="btn btn-error btn-sm"
                  onClick={() => {
                    if (confirm(`${teacher.name}ni o'chirmoqchimisiz?`)) {
                      deleteUser(teacher.id);
                    }
                  }}
                >
                  🗑️ O'chirish
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {showAddModal && (
        <Modal isOpen={true} onClose={() => setShowAddModal(false)} title="Yangi o'qituvchi qo'shish">
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            addUser({
              name: formData.get('name'),
              email: formData.get('email'),
              password: formData.get('password'),
              role: 'teacher'
            });
            setShowAddModal(false);
            e.target.reset();
          }}>
            <div className="space-y-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Ism</span>
                </label>
                <input 
                  type="text" 
                  name="name"
                  className="input input-bordered"
                  placeholder="Aziz Sharipov"
                  required
                />
              </div>
              
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Email</span>
                </label>
                <input 
                  type="email" 
                  name="email"
                  className="input input-bordered"
                  placeholder="teacher@gmail.com"
                  required
                />
              </div>
              
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Parol</span>
                </label>
                <input 
                  type="password" 
                  name="password"
                  className="input input-bordered"
                  placeholder="••••••"
                  required
                />
              </div>
              
              <div className="flex gap-2 justify-end">
                <button 
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setShowAddModal(false)}
                >
                  Bekor qilish
                </button>
                <button type="submit" className="btn btn-primary">
                  Qo'shish
                </button>
              </div>
            </div>
          </form>
        </Modal>
      )}
      
      {editingUser && (
        <Modal isOpen={true} onClose={() => setEditingUser(null)} title="O'qituvchini tahrirlash">
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            editUser(editingUser.id, {
              name: formData.get('name'),
              email: formData.get('email'),
              password: formData.get('password') || editingUser.password
            });
            setEditingUser(null);
          }}>
            <div className="space-y-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Ism</span>
                </label>
                <input 
                  type="text" 
                  name="name"
                  className="input input-bordered"
                  defaultValue={editingUser.name}
                  required
                />
              </div>
              
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Email</span>
                </label>
                <input 
                  type="email" 
                  name="email"
                  className="input input-bordered"
                  defaultValue={editingUser.email}
                  required
                />
              </div>
              
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Yangi parol (bo'sh qoldirish mumkin)</span>
                </label>
                <input 
                  type="password" 
                  name="password"
                  className="input input-bordered"
                  placeholder="••••••"
                />
              </div>
              
              <div className="flex gap-2 justify-end">
                <button 
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setEditingUser(null)}
                >
                  Bekor qilish
                </button>
                <button type="submit" className="btn btn-primary">
                  Saqlash
                </button>
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

const AdminUsers = () => {
  const { users, deleteUser, editUser, groups } = useStore();
  const [editingUser, setEditingUser] = useState(null);
  
  const getRoleText = (role) => {
    const roles = {
      teacher: 'O\'qituvchi',
      student: 'O\'quvchi',
      parent: 'Ota-ona',
      admin: 'Admin'
    };
    return roles[role];
  };
  
  const getRoleBadge = (role) => {
    const badges = {
      teacher: 'badge-primary',
      student: 'badge-secondary',
      parent: 'badge-accent',
      admin: 'badge-error'
    };
    return badges[role];
  };
  
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Barcha foydalanuvchilar</h2>
      
      <div className="overflow-x-auto">
        <table className="table table-zebra">
          <thead>
            <tr>
              <th>Ism</th>
              <th>Email</th>
              <th>Rol</th>
              <th>Qo'shimcha</th>
              <th>Amallar</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => {
              const group = groups.find(g => g.id === user.groupId);
              const child = users.find(u => u.id === user.childId);
              
              return (
                <tr key={user.id}>
                  <td className="font-semibold">{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`badge ${getRoleBadge(user.role)}`}>
                      {getRoleText(user.role)}
                    </span>
                  </td>
                  <td>
                    {user.role === 'student' && (
                      <div className="text-sm">
                        <p>Guruh: {group?.name || '-'}</p>
                        <p>Ball: {user.totalScore || 0}</p>
                      </div>
                    )}
                    {user.role === 'parent' && (
                      <div className="text-sm">
                        <p>Farzand: {child?.name || '-'}</p>
                      </div>
                    )}
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <button 
                        className="btn btn-sm btn-warning"
                        onClick={() => setEditingUser(user)}
                      >
                        ✏️
                      </button>
                      {user.role !== 'admin' && (
                        <button 
                          className="btn btn-sm btn-error"
                          onClick={() => {
                            if (confirm(`${user.name}ni o'chirmoqchimisiz?`)) {
                              deleteUser(user.id);
                            }
                          }}
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      
      {editingUser && (
        <Modal isOpen={true} onClose={() => setEditingUser(null)} title="Foydalanuvchini tahrirlash">
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const updateData = {
              name: formData.get('name'),
              email: formData.get('email')
            };
            
            if (formData.get('password')) {
              updateData.password = formData.get('password');
            }
            
            if (editingUser.role === 'student') {
              updateData.groupId = parseInt(formData.get('groupId'));
            }
            
            if (editingUser.role === 'parent') {
              updateData.childId = parseInt(formData.get('childId'));
            }
            
            editUser(editingUser.id, updateData);
            setEditingUser(null);
          }}>
            <div className="space-y-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Ism</span>
                </label>
                <input 
                  type="text" 
                  name="name"
                  className="input input-bordered"
                  defaultValue={editingUser.name}
                  required
                />
              </div>
              
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Email</span>
                </label>
                <input 
                  type="email" 
                  name="email"
                  className="input input-bordered"
                  defaultValue={editingUser.email}
                  required
                />
              </div>
              
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Yangi parol (bo'sh qoldirish mumkin)</span>
                </label>
                <input 
                  type="password" 
                  name="password"
                  className="input input-bordered"
                  placeholder="••••••"
                />
              </div>
              
              {editingUser.role === 'student' && (
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Guruh</span>
                  </label>
                  <select 
                    name="groupId"
                    className="select select-bordered"
                    defaultValue={editingUser.groupId}
                    required
                  >
                    {groups.map(g => (
                      <option key={g.id} value={g.id}>{g.name}</option>
                    ))}
                  </select>
                </div>
              )}
              
              {editingUser.role === 'parent' && (
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Farzand</span>
                  </label>
                  <select 
                    name="childId"
                    className="select select-bordered"
                    defaultValue={editingUser.childId}
                    required
                  >
                    {users.filter(u => u.role === 'student').map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              )}
              
              <div className="flex gap-2 justify-end">
                <button 
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setEditingUser(null)}
                >
                  Bekor qilish
                </button>
                <button type="submit" className="btn btn-primary">
                  Saqlash
                </button>
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

// ============================================
// MAIN APP
// ============================================
function App() {
  const { currentUser, logout } = useStore();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  
  useEffect(() => {
    setIsLoggedIn(!!currentUser);
  }, [currentUser]);
  
  const handleLogout = () => {
    logout();
    setIsLoggedIn(false);
  };
  
  if (!isLoggedIn) {
    return <Login onLogin={() => setIsLoggedIn(true)} />;
  }
  
  return (
    <div className="min-h-screen bg-base-200">
      <Navbar onLogout={handleLogout} />
      
      <div className="container mx-auto">
        {currentUser.role === 'teacher' && <TeacherDashboard />}
        {currentUser.role === 'student' && <StudentDashboard />}
        {currentUser.role === 'parent' && <ParentDashboard />}
        {currentUser.role === 'admin' && <AdminDashboard />}
      </div>
    </div>
  );
}

export default App;