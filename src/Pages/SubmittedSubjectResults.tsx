import { useState, useEffect } from "react";
import MainLayout from "../Layout/MainLayout";
import { useSessionStore } from "../store/sessionStore";
import type { ResultSubmissionInterface } from "../interface/result.interface";
import SearchInput from "../components/SearchInput";
import { useResultStore } from "../store/resultStore";
import { ArrowLeft, Eye, Loader2 } from "lucide-react";
import { useSessionTermsStore } from "../store/sessionTermsStore";
import { useNavigate } from "react-router-dom";

const SubmittedSubjectResults = () => {
  const { sessions, fetchSessions } = useSessionStore();
  const { fetchSessionTerm } = useSessionTermsStore();

  const { getSubmittedResultsAdmin } = useResultStore();
  const [submittedResults, setSubmittedResults] = useState<
    ResultSubmissionInterface[]
  >([]);
  const [displayingResults, setDisplayingResults] = useState<
    ResultSubmissionInterface[]
  >([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string>("");
  const [selectedTermId, setSelectedTermId] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingTerms, setLoadingTerms] = useState<boolean>(false);
  const [terms, setTerms] = useState<any[]>([]);
  const navigate = useNavigate();
  // Fetch sessions on component mount
  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const runTermFetch = async (sessionId: string) => {
    setLoadingTerms(true);
    try {
      const response = await fetchSessionTerm(sessionId);
      if (response.success) {
        setTerms(response.data);
      }
    } finally {
      setLoadingTerms(false);
    }
  };

  useEffect(() => {
    if (selectedSessionId) {
      runTermFetch(selectedSessionId);
    }
  }, [selectedSessionId]);
  // Fetch results when session or term changes
  const fetchResultSubmission = async () => {
    if (!selectedSessionId && selectedTermId) return;
    if (selectedSessionId && selectedTermId) {
      setLoading(true);
      try {
        const res = await getSubmittedResultsAdmin({
          academicSessionId: selectedSessionId,
          termId: selectedTermId,
        });
        if (res.success) {
          setSubmittedResults(res.data);
          setDisplayingResults(res.data);
        }
      } catch {
      } finally {
        setLoading(false);
      }
    }
  };
  useEffect(() => {
    fetchResultSubmission();
  }, [selectedSessionId, selectedTermId]);
  const handleSessionChange = (sessionId: string) => {
    setSelectedSessionId(sessionId);
  };

  const handleTermChange = (termId: string) => {
    setSelectedTermId(termId);
  };

  return (
    <MainLayout>
      <div className="p-4 md:p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="p-2 rounded-lg cursor-pointer bg-surface-secondary hover:bg-surface transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-text-primary" />
            </button>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-text-primary">
                Manage Submitted Results
              </h1>
              <p className="text-text-secondary text-sm">
                Review and manage teacher submissions
              </p>
            </div>
          </div>

          {/* Optional: Status badge */}
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-sm text-text-secondary">Live</span>
          </div>
        </div>

        {/* Session and Term Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {/* Session Select */}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Select Session
            </label>
            <select
              value={selectedSessionId}
              onChange={(e) => handleSessionChange(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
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
            <label className="block text-sm font-medium text-text-primary mb-2">
              Select Term (Optional)
            </label>
            <select
              value={selectedTermId}
              onChange={(e) => handleTermChange(e.target.value)}
              disabled={!selectedSessionId || loadingTerms}
              className="w-full px-3 py-2 rounded-lg bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="">Select a term</option>
              {terms.map((term) => (
                <option key={term.id} value={term.id}>
                  {term.name.replace(/_/g, " ")} {term.isCurrent && "(Current)"}
                </option>
              ))}
            </select>
            {loadingTerms && (
              <div className="mt-1 text-xs text-text-secondary">
                Loading terms...
              </div>
            )}
          </div>
        </div>

        {/* Search Input - Only show if there are results */}
        {submittedResults.length > 0 && (
          <div className="mb-4">
            <SearchInput<ResultSubmissionInterface>
              data={submittedResults}
              onFilteredData={setDisplayingResults}
              searchFields={[
                "teacher.user.fullName",
                "classArm.name",
                "classArm.classLevel.name",
                "status",
              ]}
              placeholder="Search by teacher name, class, or status..."
              minChars={2}
              debounceDelay={300}
              showClearButton={true}
            />
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto mb-3" />
              <p className="text-text-secondary">
                Loading submitted results...
              </p>
            </div>
          </div>
        )}

        {/* No Session Selected */}
        {!loading && !selectedSessionId && (
          <div className="text-center py-12 bg-surface-secondary rounded-lg">
            <p className="text-text-secondary">
              Please select a session to view submitted results
            </p>
          </div>
        )}

        {/* Display Results */}
        {!loading && selectedSessionId && (
          <div className="mt-6">
            {/* Results Summary */}
            {submittedResults.length > 0 && (
              <div className="mb-4 flex justify-between items-center">
                <div className="text-sm text-text-secondary">
                  Total Results: {submittedResults.length}
                  {selectedTermId && ` (Filtered by term)`}
                  {displayingResults.length !== submittedResults.length &&
                    ` | Showing: ${displayingResults.length}`}
                </div>
                <div className="text-sm text-text-secondary">
                  {
                    displayingResults.filter((r) => r.status === "PENDING")
                      .length
                  }{" "}
                  Pending |
                  {
                    displayingResults.filter((r) => r.status === "APPROVED")
                      .length
                  }{" "}
                  Approved |
                  {
                    displayingResults.filter((r) => r.status === "REJECTED")
                      .length
                  }{" "}
                  Rejected
                </div>
              </div>
            )}

            {displayingResults.length === 0 ? (
              <div className="text-center py-8 text-text-secondary bg-surface-secondary rounded-lg">
                {submittedResults.length === 0 ? (
                  <p>
                    No submitted results found for this{" "}
                    {selectedTermId ? "term" : "session"}
                  </p>
                ) : (
                  <p>No results match your search criteria</p>
                )}
              </div>
            ) : (
              <div className="bg-surface rounded-xl border border-border overflow-x-auto">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-surface-secondary border-b border-border">
                        <th className="px-4 py-3 text-left text-xs font-semibold text-text-primary uppercase tracking-wider">
                          Teacher
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-text-primary uppercase tracking-wider">
                          Class
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-text-primary uppercase tracking-wider">
                          Subject
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-text-primary uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-text-primary uppercase tracking-wider">
                          Submitted Date
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-text-primary uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {displayingResults.map((result) => (
                        <tr
                          key={result.id}
                          className="hover:bg-surface-secondary transition-colors"
                        >
                          <td className="px-4 py-3 text-sm text-text-primary">
                            {result.teacher?.user?.fullName || "N/A"}
                            <div className="text-xs text-text-secondary">
                              {result.teacher?.email || ""}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-text-primary">
                            {result.classArm?.name || "N/A"}
                            <div className="text-xs text-text-secondary">
                              {result.classArm?.classLevel?.name || ""}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-text-primary">
                            {result.subject?.name || "N/A"}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex px-2 py-1 rounded-full text-xs font-medium
                            ${result.status === "APPROVED" ? "bg-green-500/10 text-green-500" : ""}
                            ${result.status === "PENDING" ? "bg-yellow-500/10 text-yellow-500" : ""}
                            ${result.status === "REJECTED" ? "bg-red-500/10 text-red-500" : ""}
                          `}
                            >
                              {result.status}
                            </span>
                            {result.comment && result.status === "REJECTED" && (
                              <div className="text-xs text-red-500 mt-1">
                                {result.comment}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm text-text-secondary">
                            {new Date(result.submittedAt).toLocaleDateString()}
                            <div className="text-xs">
                              {new Date(
                                result.submittedAt,
                              ).toLocaleTimeString()}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <button
                              onClick={() => {
                                navigate(`/admin/results/details/${result.id}`);
                              }}
                              className="text-primary flex gap-3 items-center cursor-pointer hover:text-primary-hover text-sm font-medium"
                            >
                              <Eye className="h-4 w-4" />
                              View Details
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default SubmittedSubjectResults;
