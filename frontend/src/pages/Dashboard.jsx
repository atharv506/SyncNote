import { useState, useEffect } from 'react';
import api from "../utils/api";
import { 
  FileText, 
  Plus, 
  Search, 
  MoreVertical, 
  Share2, 
  Trash2, 
  Edit, 
  Clock,
  Users,
  LogOut,
  Settings,
  Bell,
  Grid,
  List,
  Star,
  StarOff,
  Loader
} from 'lucide-react';

export default function Dashboard() {
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);
  
  const [documents, setDocuments] = useState([]);

  const [newDocument, setNewDocument] = useState({
    title: '',
    content: ''
  });

  const [inviteData, setInviteData] = useState({
    email: '',
    username: ''
  });

  // Fetch current user and documents on component mount
// Find this in your Dashboard.jsx (around line 45)
// REPLACE the existing useEffect with this:

useEffect(() => {
  console.log('Dashboard mounted');
  console.log('Cookies:', document.cookie); // Should show cookies
  fetchCurrentUser();
  fetchDocuments();
}, []);

  const fetchCurrentUser = async () => {
    try {
      // User routes have /user prefix
      const response = await api.get('/user/me');
      setCurrentUserId(response.data.user._id);
    } catch (err) {
      console.error('Error fetching current user:', err);
      // If not authenticated, redirect to login
      if (err.response?.status === 401) {
        window.location.href = '/login';
      }
    }
  };

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fixed route to match backend: /getDocuments
      const response = await api.get('/documents/getDocuments');
      
      // Transform backend data to frontend format
      const transformedDocs = response.data.documents.map(doc => ({
        id: doc._id,
        title: doc.title,
        content: doc.content,
        owner: doc.owner === currentUserId || doc.owner._id === currentUserId ? 'You' : (doc.owner.username || doc.owner.email || doc.owner),
        collaborators: doc.collaborators || [],
        lastModified: formatDate(doc.updatedAt || doc.createdAt),
        isStarred: false,
        isOwner: doc.owner === currentUserId || doc.owner._id === currentUserId
      }));
      
      setDocuments(transformedDocs);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch documents');
      console.error('Error fetching documents:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Recently';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         doc.content.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filterTab === 'owned') return matchesSearch && doc.isOwner;
    if (filterTab === 'shared') return matchesSearch && !doc.isOwner;
    if (filterTab === 'starred') return matchesSearch && doc.isStarred;
    return matchesSearch;
  });

  const handleCreateDocument = async (e) => {
    e.preventDefault();
    
    if (!newDocument.title.trim() || !newDocument.content.trim()) {
      alert('Please provide both title and content');
      return;
    }
    
    try {
      // Fixed route: POST /documents/documents
      const response = await api.post('/documents/documents', {
        title: newDocument.title,
        content: newDocument.content
      });
      
      const newDoc = {
        id: response.data.document._id,
        title: response.data.document.title,
        content: response.data.document.content,
        owner: 'You',
        collaborators: [],
        lastModified: 'Just now',
        isStarred: false,
        isOwner: true
      };
      
      setDocuments([newDoc, ...documents]);
      setNewDocument({ title: '', content: '' });
      setShowCreateModal(false);
      alert('Document created successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create document');
      console.error('Error creating document:', err);
    }
  };

  const handleInviteCollaborator = async (e) => {
    e.preventDefault();
    
    if (!inviteData.email.trim() && !inviteData.username.trim()) {
      alert('Please provide either email or username');
      return;
    }
    
    try {
      // Fixed route: PUT /documents/:id/invite
      const response = await api.put(`/documents/${selectedDocument.id}/invite`, {
        collaboratorEmail: inviteData.email,
        collaboratorUsername: inviteData.username
      });
      
      alert(response.data.message || 'Collaborator invited successfully!');
      setInviteData({ email: '', username: '' });
      setShowInviteModal(false);
      
      // Refresh documents to show updated collaborators
      fetchDocuments();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to invite collaborator');
      console.error('Error inviting collaborator:', err);
    }
  };

  const handleDeleteDocument = async (id) => {
    if (!window.confirm('Are you sure you want to delete this document?')) {
      return;
    }
    
    try {
      // Note: You need to add DELETE route in backend
      // For now, using the existing routes you have
      await api.delete(`/documents/documents/${id}`);
      setDocuments(documents.filter(doc => doc.id !== id));
      setActiveDropdown(null);
      alert('Document deleted successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete document. Make sure you have a DELETE route in your backend.');
      console.error('Error deleting document:', err);
    }
  };

  const toggleStar = (id) => {
    setDocuments(documents.map(doc => 
      doc.id === id ? { ...doc, isStarred: !doc.isStarred } : doc
    ));
  };

  const openInviteModal = (doc) => {
    setSelectedDocument(doc);
    setShowInviteModal(true);
    setActiveDropdown(null);
  };

  const handleLogout = async () => {
    try {
      await api.post('/user/logout');
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      localStorage.clear();
      window.location.href = '/login';
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Loading documents...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-4">
            <p className="text-red-600 font-semibold mb-2">Error Loading Documents</p>
            <p className="text-red-500 text-sm">{error}</p>
          </div>
          <button
            onClick={fetchDocuments}
            className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <FileText className="w-8 h-8 text-indigo-600" />
              <h1 className="text-xl font-bold text-gray-900">CollabNotes</h1>
            </div>

            <div className="flex items-center space-x-4">
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition">
                <Bell className="w-5 h-5" />
              </button>
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition">
                <Settings className="w-5 h-5" />
              </button>
              <div className="flex items-center space-x-3 pl-4 border-l border-gray-200">
                <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white font-semibold">
                  U
                </div>
                <button 
                  onClick={handleLogout}
                  className="text-gray-600 hover:text-gray-900 transition"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Bar */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">My Documents</h2>
              <p className="text-gray-600 mt-1">
                {documents.length} document{documents.length !== 1 ? 's' : ''} total
              </p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center justify-center space-x-2 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition shadow-lg shadow-indigo-200"
            >
              <Plus className="w-5 h-5" />
              <span className="font-semibold">New Document</span>
            </button>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search documents..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              />
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-3 rounded-lg transition ${
                  viewMode === 'grid' ? 'bg-indigo-100 text-indigo-600' : 'bg-white text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-3 rounded-lg transition ${
                  viewMode === 'list' ? 'bg-indigo-100 text-indigo-600' : 'bg-white text-gray-600 hover:bg-gray-100'
                }`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center space-x-2 mt-4 border-b border-gray-200">
            {['all', 'owned', 'shared', 'starred'].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilterTab(tab)}
                className={`px-4 py-2 font-medium capitalize transition ${
                  filterTab === tab
                    ? 'text-indigo-600 border-b-2 border-indigo-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Documents Grid/List */}
        {filteredDocuments.length === 0 ? (
          <div className="text-center py-16">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {searchQuery ? 'No documents found' : 'No documents yet'}
            </h3>
            <p className="text-gray-600">
              {searchQuery ? 'Try a different search term' : 'Create your first document to get started'}
            </p>
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
            {filteredDocuments.map((doc) => (
              <div
                key={doc.id}
                className={`bg-white rounded-lg border border-gray-200 hover:shadow-lg transition cursor-pointer ${
                  viewMode === 'list' ? 'flex items-center p-4' : 'p-6'
                }`}
              >
                {viewMode === 'grid' ? (
                  <>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">{doc.title}</h3>
                        <p className="text-sm text-gray-600 line-clamp-2">{doc.content}</p>
                      </div>
                      <div className="flex items-center space-x-1 ml-2">
                        <button
                          onClick={() => toggleStar(doc.id)}
                          className="p-1 hover:bg-gray-100 rounded"
                        >
                          {doc.isStarred ? (
                            <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                          ) : (
                            <StarOff className="w-5 h-5 text-gray-400" />
                          )}
                        </button>
                        <div className="relative">
                          <button
                            onClick={() => setActiveDropdown(activeDropdown === doc.id ? null : doc.id)}
                            className="p-1 hover:bg-gray-100 rounded"
                          >
                            <MoreVertical className="w-5 h-5 text-gray-600" />
                          </button>
                          {activeDropdown === doc.id && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-10">
                              <button
                                onClick={() => {
                                  alert(`Opening document: ${doc.title}`);
                                  setActiveDropdown(null);
                                }}
                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                              >
                                <Edit className="w-4 h-4" />
                                <span>Edit</span>
                              </button>
                              <button
                                onClick={() => openInviteModal(doc)}
                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                              >
                                <Share2 className="w-4 h-4" />
                                <span>Share</span>
                              </button>
                              {doc.isOwner && (
                                <button
                                  onClick={() => handleDeleteDocument(doc.id)}
                                  className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  <span>Delete</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4" />
                        <span>{doc.lastModified}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Users className="w-4 h-4" />
                        <span>{doc.collaborators.length + 1}</span>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center space-x-2">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        doc.isOwner ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {doc.isOwner ? 'Owner' : 'Shared'}
                      </span>
                      {doc.collaborators.length > 0 && (
                        <span className="text-xs text-gray-600">
                          +{doc.collaborators.length} collaborator{doc.collaborators.length > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <FileText className="w-5 h-5 text-gray-400" />
                        <div>
                          <h3 className="font-semibold text-gray-900">{doc.title}</h3>
                          <p className="text-sm text-gray-600">{doc.lastModified}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Users className="w-4 h-4" />
                        <span>{doc.collaborators.length + 1}</span>
                      </div>
                      <button
                        onClick={() => toggleStar(doc.id)}
                        className="p-1 hover:bg-gray-100 rounded"
                      >
                        {doc.isStarred ? (
                          <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                        ) : (
                          <StarOff className="w-5 h-5 text-gray-400" />
                        )}
                      </button>
                      <div className="relative">
                        <button
                          onClick={() => setActiveDropdown(activeDropdown === doc.id ? null : doc.id)}
                          className="p-1 hover:bg-gray-100 rounded"
                        >
                          <MoreVertical className="w-5 h-5 text-gray-600" />
                        </button>
                        {activeDropdown === doc.id && (
                          <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-10">
                            <button
                              onClick={() => {
                                alert(`Opening document: ${doc.title}`);
                                setActiveDropdown(null);
                              }}
                              className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                            >
                              <Edit className="w-4 h-4" />
                              <span>Edit</span>
                            </button>
                            <button
                              onClick={() => openInviteModal(doc)}
                              className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                            >
                              <Share2 className="w-4 h-4" />
                              <span>Share</span>
                            </button>
                            {doc.isOwner && (
                              <button
                                onClick={() => handleDeleteDocument(doc.id)}
                                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
                              >
                                <Trash2 className="w-4 h-4" />
                                <span>Delete</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Create Document Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-900">Create New Document</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <span className="text-2xl">&times;</span>
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Document Title
                </label>
                <input
                  type="text"
                  value={newDocument.title}
                  onChange={(e) => setNewDocument({ ...newDocument, title: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  placeholder="Enter document title"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Initial Content
                </label>
                <textarea
                  value={newDocument.content}
                  onChange={(e) => setNewDocument({ ...newDocument, content: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  rows="4"
                  placeholder="Start writing..."
                  required
                />
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateDocument}
                  className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition"
                >
                  Create
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Invite Collaborator Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-900">Invite Collaborator</h3>
              <button
                onClick={() => setShowInviteModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <span className="text-2xl">&times;</span>
              </button>
            </div>
            {selectedDocument && (
              <p className="text-sm text-gray-600 mb-4">
                Inviting to: <span className="font-semibold">{selectedDocument.title}</span>
              </p>
            )}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={inviteData.email}
                  onChange={(e) => setInviteData({ ...inviteData, email: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  placeholder="colleague@example.com"
                />
              </div>
              <div className="text-center text-sm text-gray-500">OR</div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Username
                </label>
                <input
                  type="text"
                  value={inviteData.username}
                  onChange={(e) => setInviteData({ ...inviteData, username: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  placeholder="username"
                />
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleInviteCollaborator}
                  className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition"
                >
                  Send Invite
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}