import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const PublicSigning = () => {
  const { token } = useParams();
  const [signature, setSignature] = useState(null);
  const [signatureText, setSignatureText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchSignature();
  }, [token]);

  const fetchSignature = async () => {
    try {
      const response = await axios.get(`/api/signatures/token/${token}`);
      setSignature(response.data.signature);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired signature link');
    } finally {
      setLoading(false);
    }
  };

  const handleSign = async (e) => {
    e.preventDefault();
    setError('');

    if (!signatureText.trim()) {
      setError('Please enter your signature');
      return;
    }

    try {
      await axios.post(`/api/signatures/sign/${token}`, {
        signatureText: signatureText.trim()
      });
      setSuccess('Document signed successfully!');
      setSignature({ ...signature, status: 'Signed' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to sign document');
    }
  };

  const handleReject = async () => {
    if (!window.confirm('Are you sure you want to reject this signature request?')) {
      return;
    }

    try {
      await axios.post(`/api/signatures/reject/${token}`);
      setSuccess('Signature request rejected');
      setSignature({ ...signature, status: 'Rejected' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reject signature request');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (error && !signature) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="max-w-md w-full">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        </div>
      </div>
    );
  }

  if (signature.status !== 'Pending') {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">
              {signature.status === 'Signed' ? 'Document Already Signed' : 'Request Rejected'}
            </h2>
            <p className="text-gray-600">
              This signature request has already been processed.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Sign Document</h1>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
              {success}
            </div>
          )}

          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-2">Document: {signature.documentId.title}</h2>
            <p className="text-gray-600">Requested for: {signature.signerEmail}</p>
          </div>

          <div className="mb-6 border rounded p-4 bg-gray-50">
            <iframe
              src={`http://localhost:5000/uploads/${signature.documentId.filePath}`}
              className="w-full h-96"
              title="PDF Preview"
            />
          </div>

          {!success && (
            <form onSubmit={handleSign} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Signature
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-2xl font-cursive"
                  placeholder="Type your name"
                  value={signatureText}
                  onChange={(e) => setSignatureText(e.target.value)}
                  required
                />
                <p className="mt-2 text-sm text-gray-500">
                  This will be placed on the document at the designated location
                </p>
              </div>

              <div className="flex space-x-4">
                <button
                  type="submit"
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 px-6 rounded-md font-semibold"
                >
                  Sign Document
                </button>
                <button
                  type="button"
                  onClick={handleReject}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 px-6 rounded-md font-semibold"
                >
                  Reject
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default PublicSigning;
