import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const DocumentViewer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [document, setDocument] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [signatures, setSignatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDocument();
    fetchAuditLogs();
    fetchSignatures();
  }, [id]);

  const fetchDocument = async () => {
    try {
      const response = await axios.get(`/api/docs/${id}`);
      setDocument(response.data.document);
    } catch (err) {
      setError('Failed to fetch document');
    } finally {
      setLoading(false);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      const response = await axios.get(`/api/audit/${id}`);
      setAuditLogs(response.data.auditLogs);
    } catch (err) {
      console.error('Failed to fetch audit logs');
    }
  };

  const fetchSignatures = async () => {
    try {
      const response = await axios.get(`/api/signatures/document/${id}`);
      setSignatures(response.data.signatures);
    } catch (err) {
      console.error('Failed to fetch signatures');
    }
  };

  const handleDownload = async () => {
    try {
      const response = await axios.get(`/api/docs/${id}/download`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${document.title}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to download document');
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  if (error || !document) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error || 'Document not found'}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <button
          onClick={() => navigate('/dashboard')}
          className="text-blue-600 hover:text-blue-800 mb-4"
        >
          ← Back to Dashboard
        </button>
        <h1 className="text-3xl font-bold text-gray-900">{document.title}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="mb-4 flex justify-between items-center">
              <h2 className="text-xl font-semibold">Document Preview</h2>
              <button
                onClick={handleDownload}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
              >
                Download PDF
              </button>
            </div>
            <div className="border rounded p-4 bg-gray-50">
              <iframe
                src={`http://localhost:5000/uploads/${document.filePath}`}
                className="w-full h-96"
                title="PDF Preview"
              />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Document Info</h2>
            <div className="space-y-2">
              <div>
                <span className="font-medium">Status:</span>
                <span className={`ml-2 px-2 py-1 rounded text-sm ${
                  document.status === 'Signed' ? 'bg-green-100 text-green-800' :
                  document.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {document.status}
                </span>
              </div>
              <div>
                <span className="font-medium">Created:</span>
                <span className="ml-2">{new Date(document.createdAt).toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Signature Requests</h2>
            {signatures.length === 0 ? (
              <p className="text-gray-600">No signature requests yet</p>
            ) : (
              <div className="space-y-3">
                {signatures.map((sig) => (
                  <div key={sig._id} className="border rounded p-3 bg-gray-50">
                    <div className="text-sm">
                      <div className="font-medium">{sig.signerEmail}</div>
                      <div className={`text-xs mb-2 ${
                        sig.status === 'Signed' ? 'text-green-600' :
                        sig.status === 'Rejected' ? 'text-red-600' :
                        'text-yellow-600'
                      }`}>
                        Status: {sig.status}
                      </div>
                      {sig.status === 'Pending' && sig.token && (
                        <div className="mt-2">
                          <div className="text-xs text-gray-600 mb-1">Signature Link:</div>
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              readOnly
                              value={`${window.location.origin}/sign/${sig.token}`}
                              className="flex-1 text-xs px-2 py-1 border rounded bg-white"
                            />
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(`${window.location.origin}/sign/${sig.token}`);
                                alert('Link copied to clipboard!');
                              }}
                              className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-1 rounded"
                            >
                              Copy
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Audit Log</h2>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {auditLogs.map((log) => (
                <div key={log._id} className="text-sm border-b pb-2">
                  <div className="font-medium">{log.action}</div>
                  <div className="text-gray-600">{log.user}</div>
                  <div className="text-xs text-gray-500">
                    {new Date(log.timestamp).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentViewer;
