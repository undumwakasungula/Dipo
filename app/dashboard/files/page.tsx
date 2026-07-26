'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getUserFiles, deleteFile, archiveFile, formatFileSize, ALLOWED_FILE_TYPES } from '@/lib/file-management';
import { Download, Trash2, Archive, Upload, File } from 'lucide-react';
import { toast } from 'sonner';

export default function FilesPage() {
  const { user } = useAuth();
  const [files, setFiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [archiving, setArchiving] = useState<string | null>(null);

  useEffect(() => {
    const loadFiles = async () => {
      if (!user) return;
      try {
        const userFiles = await getUserFiles(user.uid);
        setFiles(userFiles);
      } catch (error) {
        console.error('Error loading files:', error);
        toast.error('Failed to load files');
      } finally {
        setLoading(false);
      }
    };

    loadFiles();
  }, [user]);

  const handleDelete = async (fileId: string) => {
    if (!confirm('Are you sure you want to delete this file?')) return;

    setDeleting(fileId);
    try {
      await deleteFile(fileId);
      setFiles(files.filter(f => f.id !== fileId));
      toast.success('File deleted');
    } catch (error) {
      toast.error('Failed to delete file');
    } finally {
      setDeleting(null);
    }
  };

  const handleArchive = async (fileId: string) => {
    setArchiving(fileId);
    try {
      await archiveFile(fileId);
      setFiles(files.filter(f => f.id !== fileId));
      toast.success('File archived');
    } catch (error) {
      toast.error('Failed to archive file');
    } finally {
      setArchiving(null);
    }
  };

  const getCategoryBadgeColor = (category: string) => {
    const colors: Record<string, string> = {
      kyc: 'bg-blue-100 text-blue-800',
      loan: 'bg-green-100 text-green-800',
      savings: 'bg-purple-100 text-purple-800',
      other: 'bg-gray-100 text-gray-800',
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">File Management</h1>
        <p className="text-muted-foreground mt-1">View, download, and manage your documents</p>
      </div>

      {/* File Upload Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">Supported Formats</h3>
        <div className="grid md:grid-cols-3 gap-4 text-sm text-blue-800">
          <div>
            <p className="font-medium">Images (JPG, PNG)</p>
            <p>Max 5MB per file</p>
          </div>
          <div>
            <p className="font-medium">PDF Documents</p>
            <p>Max 10MB per file</p>
          </div>
          <div>
            <p className="font-medium">Common Uses</p>
            <p>KYC, Loans, Savings</p>
          </div>
        </div>
      </div>

      {/* Files Table */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : files.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <File className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-muted-foreground">No files uploaded yet</p>
          <p className="text-sm text-muted-foreground mt-2">Your documents will appear here</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">File Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Size</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Uploaded</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {files.map((file) => (
                  <tr key={file.id} className="border-b hover:bg-gray-50 transition">
                    <td className="px-6 py-4 text-sm font-medium">{file.fileName}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-3 py-1 rounded-full font-medium ${getCategoryBadgeColor(file.category)}`}>
                        {file.category.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{file.documentType}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{formatFileSize(file.fileSize)}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(file.uploadedAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <a
                          href={file.downloadUrl}
                          download={file.fileName}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded transition"
                          title="Download"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                        <button
                          onClick={() => handleArchive(file.id)}
                          disabled={archiving === file.id}
                          className="p-2 text-yellow-600 hover:bg-yellow-50 rounded transition disabled:opacity-50"
                          title="Archive"
                        >
                          <Archive className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(file.id)}
                          disabled={deleting === file.id}
                          className="p-2 text-red-600 hover:bg-red-50 rounded transition disabled:opacity-50"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Storage Info */}
      {files.length > 0 && (
        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="font-semibold mb-4">Storage Usage</h3>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600 mb-2">Total Files: {files.length}</p>
              <p className="text-sm text-gray-600">Total Size: {formatFileSize(files.reduce((sum, f) => sum + f.fileSize, 0))}</p>
            </div>
            <p className="text-xs text-gray-500 mt-3">Files are retained for documentation purposes. Archive or delete files you no longer need.</p>
          </div>
        </div>
      )}
    </div>
  );
}
