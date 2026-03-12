import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const SignaturePlacement = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [document, setDocument] = useState(null);
  const [signerEmail, setSignerEmail] = useState('');
  const [position, setPosition] = useState({ x: 200, y: 200 });
  const [isDragging, setIsDragging] = useState(false);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchDocument();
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

  const handleMouseDown = (e) => {
    setIsDragging(true);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    
    const container = e.currentTarget;
    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left - 90; // Center the box (180px / 2)
    const y = e.clientY - rect.top - 40; // Center the box (80px / 2)
    
    // Keep within bounds
    const maxX = rect.width - 180;
    const maxY = rect.height - 80;
    
    setPosition({
      x: Math.max(0, Math.min(x, maxX)),
      y: Math.max(0, Math.min(y, maxY))
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!signerEmail) {
      setError('Please provide signer email');
      return;
    }

    try {
      const response = await axios.post('/api/signatures', {
        documentId: id,
        page,
        x: position.x,
        y: position.y,
        signerEmail
      });

      setSuccess(`Signature request created! Share this link: ${response.data.signUrl}`);
      setTimeout(() => {
        navigate(`/document/${id}`);
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create signature request');
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  if (error && !document) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <button
          onClick={() => navigate(`/document/${id}`)}
          className="text-blue-600 hover:text-blue-800 mb-4"
        >
          ← Back to Document
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Place Signature Field</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Drag the signature box to desired position</h2>
            <p className="text-sm text-gray-600 mb-4">
              Click anywhere on the PDF to position the signature box, or drag it to move
            </p>
            <div 
              className="relative border-2 border-gray-300 rounded bg-gray-50 cursor-crosshair" 
              style={{ height: '600px', overflow: 'hidden' }}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              {/* PDF Preview */}
              <div className="absolute inset-0" style={{ zIndex: 1, pointerEvents: 'none' }}>
                <iframe
                  src={`http://localhost:5000/uploads/${document.filePath}`}
                  className="w-full h-full"
                  title="PDF Preview"
                />
              </div>
              
              {/* Draggable Box */}
              <div 
                className="absolute bg-blue-500 border-4 border-blue-700 rounded-lg shadow-2xl flex flex-col items-center justify-center text-white font-bold cursor-move hover:bg-blue-600 transition-all"
                style={{ 
                  left: `${position.x}px`,
                  top: `${position.y}px`,
                  width: '180px', 
                  height: '80px',
                  zIndex: 10,
                  userSelect: 'none',
                  opacity: isDragging ? 0.8 : 1
                }}
                onMouseDown={handleMouseDown}
              >
                <div className="text-lg">✍️ Signature</div>
                <div className="text-xs mt-1 opacity-90">Drag Me!</div>
              </div>
            </div>
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
              <div className="text-sm font-medium text-blue-900">
                Current Position: X: {Math.round(position.x)}px, Y: {Math.round(position.y)}px
              </div>
              <div className="text-xs text-blue-700 mt-1">
                The signature will be placed at these coordinates on the PDF
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Signature Details</h2>
            
            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                {error}
              </div>
            )}

            {success && (
              <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
                <div className="font-semibold mb-2">Success!</div>
                <div className="text-sm mb-2">Signature request created successfully!</div>
                <div className="text-xs mb-2">Share this link with the signer:</div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={success.split('Share this link: ')[1] || ''}
                    className="flex-1 text-xs px-2 py-1 border rounded bg-white text-gray-800"
                  />
                  <button
                    onClick={() => {
                      const link = success.split('Share this link: ')[1];
                      if (link) {
                        navigator.clipboard.writeText(link);
                        alert('Link copied to clipboard!');
                      }
                    }}
                    className="bg-green-600 hover:bg-green-700 text-white text-xs px-3 py-1 rounded"
                  >
                    Copy
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Signer Email
                </label>
                <input
                  type="email"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="signer@example.com"
                  value={signerEmail}
                  onChange={(e) => setSignerEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Page Number
                </label>
                <input
                  type="number"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  value={page}
                  onChange={(e) => setPage(parseInt(e.target.value))}
                  min="0"
                />
                <p className="text-xs text-gray-500 mt-1">0 = first page, 1 = second page, etc.</p>
              </div>

              <div className="bg-gray-50 p-3 rounded border border-gray-200">
                <div className="text-xs text-gray-600 mb-2">Quick Position:</div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPosition({ x: 240, y: 10 })}
                    className="text-xs bg-gray-200 hover:bg-gray-300 px-2 py-1 rounded"
                  >
                    Top Left
                  </button>
                  <button
                    type="button"
                    onClick={() => setPosition({ x: 350, y: 10 })}
                    className="text-xs bg-gray-200 hover:bg-gray-300 px-2 py-1 rounded"
                  >
                    Top Center
                  </button>
                  <button
                    type="button"
                    onClick={() => setPosition({ x: 460, y: 10 })}
                    className="text-xs bg-gray-200 hover:bg-gray-300 px-2 py-1 rounded"
                  >
                    Top Right
                  </button>
                  <button
                    type="button"
                    onClick={() => setPosition({ x: 240, y: 510 })}
                    className="text-xs bg-gray-200 hover:bg-gray-300 px-2 py-1 rounded"
                  >
                    Bottom Left
                  </button>
                  <button
                    type="button"
                    onClick={() => setPosition({ x: 350, y: 510 })}
                    className="text-xs bg-gray-200 hover:bg-gray-300 px-2 py-1 rounded"
                  >
                    Bottom Center
                  </button>
                  <button
                    type="button"
                    onClick={() => setPosition({ x: 460, y: 510 })}
                    className="text-xs bg-gray-200 hover:bg-gray-300 px-2 py-1 rounded"
                  >
                    Bottom Right
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-md"
              >
                Create Signature Request
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignaturePlacement;
