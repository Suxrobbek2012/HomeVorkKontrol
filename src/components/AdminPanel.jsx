const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('stats');
  
  return (
    <div className="p-4 space-y-6">
      <div className="flex gap-2 overflow-x-auto pb-2">
        {['stats', 'groups', 'students', 'teachers', 'parents', 'users'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`btn btn-sm ${activeTab === tab ? 'btn-primary' : 'btn-ghost'}`}
          >
            {tab === 'stats' && '📊 Statistika'}
            {tab === 'groups' && '📚 Guruhlar'}
            {tab === 'students' && '👥 O\'quvchilar'}
            {tab === 'teachers' && '👨‍🏫 O\'qituvchilar'}
            {tab === 'parents' && '👪 Ota-onalar'}
            {tab === 'users' && '🔧 Foydalanuvchilar'}
          </button>
        ))}
      </div>
      
      {activeTab === 'stats' && <AdminStatistics />}
      {activeTab === 'groups' && <AdminGroups />}
      {activeTab === 'students' && <AdminStudents />}
      {activeTab === 'teachers' && <AdminTeachers />}
      {activeTab === 'parents' && <AdminParents />}
      {activeTab === 'users' && <AdminUsers />}
    </div>
  );
};