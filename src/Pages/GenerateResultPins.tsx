import React, { useState, useEffect, useCallback } from 'react';
import MainLayout from '../Layout/MainLayout';
import { useNavigate } from 'react-router-dom';
import { useSessionStore } from '../store/sessionStore';
import { useSessionTermsStore } from '../store/sessionTermsStore';
import { useResultStore } from '../store/resultStore';
import {
  ArrowLeft,
  Loader2,
  CreditCard,
  Calendar,
  BookOpen,
  Hash,
  FileText,
  CheckCircle,
  Download,
  Printer,
  Copy,
  Eye,
  XCircle,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import toast from 'react-hot-toast';
import { useResultPinStore } from '../store/resultPinStore';

interface GeneratedPin {
  id: string;
  pin: string;
  serialNumber: string;
  status: 'ACTIVE' | 'USED' | 'EXPIRED';
  createdAt: string;
  expiresAt: string;
}

const GenerateResultPin = () => {
  const navigate = useNavigate();
  const { sessions, fetchSessions } = useSessionStore();
  const { fetchSessionTerm } = useSessionTermsStore();
  const { generateResultPins } = useResultPinStore();

  const [selectedSessionId, setSelectedSessionId] = useState<string>("");
  const [selectedTermId, setSelectedTermId] = useState<string>("");
  const [numberOfPins, setNumberOfPins] = useState<number>(10);
  const [terms, setTerms] = useState<any[]>([]);
  const [loadingTerms, setLoadingTerms] = useState<boolean>(false);
  const [generating, setGenerating] = useState<boolean>(false);
  const [generatedPins, setGeneratedPins] = useState<GeneratedPin[]>([]);
  const [showPinsModal, setShowPinsModal] = useState<boolean>(false);

  // Fetch sessions on mount
  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  // Fetch terms when session changes
  const runTermFetch = useCallback(async (sessionId: string) => {
    setLoadingTerms(true);
    try {
      const response = await fetchSessionTerm(sessionId);
      if (response.success) {
        setTerms(response.data);
      }
    } catch (error) {
      console.error("Error fetching terms:", error);
      toast.error("Failed to load terms");
    } finally {
      setLoadingTerms(false);
    }
  }, [fetchSessionTerm]);

  useEffect(() => {
    if (selectedSessionId) {
      runTermFetch(selectedSessionId);
      setSelectedTermId("");
    }
  }, [selectedSessionId, runTermFetch]);

  const handleGenerate = async () => {
    if (!selectedSessionId) {
      toast.error("Please select a session");
      return;
    }
    if (!selectedTermId) {
      toast.error("Please select a term");
      return;
    }
    if (numberOfPins < 1) {
      toast.error("Please enter a valid number of pins (minimum 1)");
      return;
    }
    if (numberOfPins > 500) {
      toast.error("Maximum 500 pins per batch");
      return;
    }

    setGenerating(true);
    try {
      const response = await generateResultPins({
        academicSessionId: selectedSessionId,
        termId: selectedTermId,
        quantity: numberOfPins,
      });

      if (response.success) {
        setGeneratedPins(response.data.pins);
        setShowPinsModal(true);
        toast.success(`${numberOfPins} result PIN(s) generated successfully!`);
      } else {
        toast.error(response.message || "Failed to generate PINs");
      }
    } catch (error) {
      console.error("Error generating PINs:", error);
      toast.error("An error occurred while generating PINs");
    } finally {
      setGenerating(false);
    }
  };

  const handleCopyPin = (pin: string) => {
    navigator.clipboard.writeText(pin);
    toast.success("PIN copied to clipboard!");
  };

  const handleCopyAllPins = () => {
    const allPins = generatedPins.map(p => `${p.serialNumber} - ${p.pin}`).join('\n');
    navigator.clipboard.writeText(allPins);
    toast.success(`${generatedPins.length} PINs copied to clipboard!`);
  };

  const handleDownloadCSV = () => {
    const headers = ['Serial Number', 'PIN Code', 'Status', 'Created At', 'Expires At'];
    const csvData = generatedPins.map(pin => [
      pin.serialNumber,
      pin.pin,
      pin.status,
      new Date(pin.createdAt).toLocaleString(),
      new Date(pin.expiresAt).toLocaleString()
    ]);

    const csvContent = [headers, ...csvData].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `result_pins_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("PINs exported to CSV!");
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Result PINs - ${new Date().toLocaleDateString()}</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              h1 { color: #333; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f5f5f5; }
              .header { margin-bottom: 20px; }
              .pin-code { font-family: monospace; font-size: 14px; font-weight: bold; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Result Access PINs</h1>
              <p>Session: ${selectedSession?.name}</p>
              <p>Term: ${selectedTerm?.name?.replace(/_/g, " ")}</p>
              <p>Generated: ${new Date().toLocaleString()}</p>
              <p>Total PINs: ${generatedPins.length}</p>
            </div>
            <table>
              <thead>
                <tr>
                  <th>S/No</th>
                  <th>Serial Number</th>
                  <th>PIN Code</th>
                  <th>Created At</th>
                  <th>Expires At</th>
                </tr>
              </thead>
              <tbody>
                ${generatedPins.map((pin, index) => `
                  <tr>
                    <td>${index + 1}</td>
                    <td>${pin.serialNumber}</td>
                    <td class="pin-code">${pin.pin}</td>
                    <td>${new Date(pin.createdAt).toLocaleString()}</td>
                    <td>${new Date(pin.expiresAt).toLocaleString()}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const selectedSession = sessions.find(s => s.id === selectedSessionId);
  const selectedTerm = terms.find(t => t.id === selectedTermId);

  return (
    <MainLayout>
      <div className="p-4 md:p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-1.5 rounded-lg bg-surface-secondary hover:bg-surface transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-text-primary" />
          </button>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-text-primary">
              Generate Result PINs
            </h1>
            <p className="text-text-secondary text-sm mt-0.5">
              Generate access PINs for students to view their results
            </p>
          </div>
        </div>

        {/* Generation Form */}
        <div className="bg-surface rounded-xl border border-border p-5">
          <h2 className="text-md font-semibold text-text-primary mb-4">
            PIN Generation Settings
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
            {/* Session Select */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">
                Academic Session *
              </label>
              <select
                value={selectedSessionId}
                onChange={(e) => setSelectedSessionId(e.target.value)}
                className="w-full px-3 py-1.5 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
              >
                <option value="">Select a session</option>
                {sessions.map((session) => (
                  <option key={session.id} value={session.id}>
                    {session.name} {session.isCurrent && "(Current)"}
                  </option>
                ))}
              </select>
            </div>

            {/* Term Select */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">
                Term *
              </label>
              <select
                value={selectedTermId}
                onChange={(e) => setSelectedTermId(e.target.value)}
                disabled={!selectedSessionId || loadingTerms}
                className="w-full px-3 py-1.5 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <option value="">Select a term</option>
                {terms.map((term) => (
                  <option key={term.id} value={term.id}>
                    {term.name.replace(/_/g, " ")} {term.isCurrent && "(Current)"}
                  </option>
                ))}
              </select>
              {loadingTerms && (
                <div className="mt-1 text-xs text-text-secondary flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Loading terms...
                </div>
              )}
            </div>

            {/* Number of Pins */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">
                Number of PINs *
              </label>
              <div className="relative">
                <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
                <input
                  type="number"
                  value={numberOfPins}
                  onChange={(e) => setNumberOfPins(parseInt(e.target.value) || 0)}
                  min={1}
                  max={500}
                  className="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <p className="mt-1 text-xs text-text-secondary">
                Min: 1 | Max: 500
              </p>
            </div>
          </div>

          {/* Selection Summary */}
          {selectedSessionId && selectedTermId && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 bg-surface-secondary rounded-lg border border-border mb-5"
            >
              <div className="flex items-center gap-4 text-sm flex-wrap">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-text-secondary" />
                  <span className="text-text-secondary">Session:</span>
                  <span className="text-text-primary font-medium">{selectedSession?.name}</span>
                </div>
                <div className="w-px h-4 bg-border"></div>
                <div className="flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-text-secondary" />
                  <span className="text-text-secondary">Term:</span>
                  <span className="text-text-primary font-medium">{selectedTerm?.name?.replace(/_/g, " ")}</span>
                </div>
                <div className="w-px h-4 bg-border"></div>
                <div className="flex items-center gap-1.5">
                  <Hash className="w-4 h-4 text-text-secondary" />
                  <span className="text-text-secondary">Quantity:</span>
                  <span className="text-text-primary font-medium">{numberOfPins} PIN(s)</span>
                </div>
              </div>
            </motion.div>
          )}

          {/* Generate Button */}
          <div className="flex justify-end">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleGenerate}
              disabled={!selectedSessionId || !selectedTermId || numberOfPins < 1 || generating}
              className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-primary text-white font-medium hover:bg-primary-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4" />
                  Generate PINs
                </>
              )}
            </motion.button>
          </div>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-primary/5 rounded-lg p-3 border border-primary/20">
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-semibold text-text-primary">What are Result PINs?</h3>
            </div>
            <p className="text-xs text-text-secondary mt-1">
              Result PINs are unique codes that students use to access their term results online.
            </p>
          </div>

          <div className="bg-primary/5 rounded-lg p-3 border border-primary/20">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-semibold text-text-primary">How to Use</h3>
            </div>
            <p className="text-xs text-text-secondary mt-1">
              Share the generated PINs with students. Each PIN can be used once to access results.
            </p>
          </div>

          <div className="bg-primary/5 rounded-lg p-3 border border-primary/20">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-semibold text-text-primary">Validity</h3>
            </div>
            <p className="text-xs text-text-secondary mt-1">
              PINs are valid for the current academic session only and expire after use.
            </p>
          </div>
        </div>

        {/* Generated Pins Modal */}
        <AnimatePresence>
          {showPinsModal && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-surface rounded-xl border border-border max-w-4xl w-full max-h-[80vh] overflow-hidden flex flex-col"
              >
                {/* Modal Header */}
                <div className="flex items-center justify-between p-5 border-b border-border">
                  <div>
                    <h2 className="text-lg font-bold text-text-primary">
                      Generated Result PINs
                    </h2>
                    <p className="text-xs text-text-secondary mt-0.5">
                      {generatedPins.length} PIN(s) generated for {selectedTerm?.name?.replace(/_/g, " ")} {selectedSession?.name}
                    </p>
                  </div>
                  <button
                    onClick={() => setShowPinsModal(false)}
                    className="p-1 rounded-lg hover:bg-surface-secondary transition-colors"
                  >
                    <XCircle className="w-5 h-5 text-text-secondary" />
                  </button>
                </div>

                {/* Modal Content */}
                <div className="flex-1 overflow-auto p-5">
                  <div className="space-y-3">
                    {/* Action Buttons */}
                    <div className="flex gap-2 justify-end mb-4">
                      <button
                        onClick={handleCopyAllPins}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-text-primary hover:bg-surface-secondary transition-colors text-sm"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        Copy All
                      </button>
                      <button
                        onClick={handleDownloadCSV}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-text-primary hover:bg-surface-secondary transition-colors text-sm"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Export CSV
                      </button>
                      <button
                        onClick={handlePrint}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-text-primary hover:bg-surface-secondary transition-colors text-sm"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Print
                      </button>
                    </div>

                    {/* PINs Table */}
                    <div className="bg-surface rounded-lg border border-border overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="bg-surface-secondary border-b border-border">
                              <th className="px-3 py-2 text-left text-xs font-semibold text-text-primary">S/No</th>
                              <th className="px-3 py-2 text-left text-xs font-semibold text-text-primary">Serial Number</th>
                              <th className="px-3 py-2 text-left text-xs font-semibold text-text-primary">PIN Code</th>
                              <th className="px-3 py-2 text-left text-xs font-semibold text-text-primary">Status</th>
                              <th className="px-3 py-2 text-left text-xs font-semibold text-text-primary">Expires</th>
                              <th className="px-3 py-2 text-center text-xs font-semibold text-text-primary">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {generatedPins.map((pin, index) => (
                              <tr key={pin.id} className="hover:bg-surface-secondary transition-colors">
                                <td className="px-3 py-2 text-sm text-text-secondary">{index + 1}</td>
                                <td className="px-3 py-2">
                                  <code className="text-xs font-mono text-text-primary">{pin.serialNumber}</code>
                                </td>
                                <td className="px-3 py-2">
                                  <code className="text-sm font-mono font-bold text-primary">{pin.pin}</code>
                                </td>
                                <td className="px-3 py-2">
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-green-500/10 text-green-500">
                                    <CheckCircle className="w-3 h-3" />
                                    {pin.status}
                                  </span>
                                </td>
                                <td className="px-3 py-2 text-xs text-text-secondary">
                                  {new Date(pin.expiresAt).toLocaleDateString()}
                                </td>
                                <td className="px-3 py-2 text-center">
                                  <button
                                    onClick={() => handleCopyPin(pin.pin)}
                                    className="p-1 rounded hover:bg-primary/10 transition-colors"
                                    title="Copy PIN"
                                  >
                                    <Copy className="w-3.5 h-3.5 text-primary" />
                                  </button>
                                </td>
                               </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="flex justify-end gap-3 p-5 border-t border-border">
                  <button
                    onClick={() => setShowPinsModal(false)}
                    className="px-4 py-1.5 rounded-lg border border-border text-text-primary hover:bg-surface-secondary transition-colors text-sm"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      setShowPinsModal(false);
                      setSelectedSessionId("");
                      setSelectedTermId("");
                      setNumberOfPins(10);
                      setGeneratedPins([]);
                    }}
                    className="px-4 py-1.5 rounded-lg bg-primary text-white hover:bg-primary-hover transition-colors text-sm"
                  >
                    Generate More
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </MainLayout>
  );
};

export default GenerateResultPin;