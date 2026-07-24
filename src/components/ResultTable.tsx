import { motion, AnimatePresence } from "motion/react";
import type { SubjectResultInterface } from "../interface/result.interface";
interface TableProps {
  displayedResults: SubjectResultInterface[];
  withAction?: boolean;
}
const ResultTable = ({
  displayedResults,
  withAction,
}: TableProps) => {
  const getTotal = (result: any) => {
    const test1 = result.test1 || null;
    const test2 = result.test2 || null;
    const exam = result.exam || null;
    return (test1 || 0) + (test2 || 0) + (exam || 0);
  };

  const getGrade = (total: number) => {
    if (total >= 70) return "A";
    if (total >= 60) return "B";
    if (total >= 50) return "C";
    if (total >= 40) return "D";
    if (total >= 30) return "E";
    if (!total) return "N/A";
    return "F";
  };

  const getRemark = (grade: string) => {
    switch (grade) {
      case "A":
        return "Excellent";
      case "B":
        return "Very Good";
      case "C":
        return "Good";
      case "D":
        return "Credit";
      case "E":
        return "Pass";
      default:
        return "N/A";
    }
  };
  return (
    <div className="bg-surface rounded-xl border border-border overflow-x-auto">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-surface-secondary border-b border-border">
              <th className="px-2 py-1.5 text-left text-[10px] font-semibold text-text-primary uppercase tracking-wider">
                S/No
              </th>
              <th className="px-2 py-1.5 text-left text-[10px] font-semibold text-text-primary uppercase tracking-wider">
                Student Name
              </th>
              <th className="px-2 py-1.5 text-left text-[10px] font-semibold text-text-primary uppercase tracking-wider">
                Admission No.
              </th>
              <th className="px-2 py-1.5 text-left text-[10px] font-semibold text-text-primary uppercase tracking-wider">
                CA 1
              </th>
              <th className="px-2 py-1.5 text-left text-[10px] font-semibold text-text-primary uppercase tracking-wider">
                CA 2
              </th>
              <th className="px-2 py-1.5 text-left text-[10px] font-semibold text-text-primary uppercase tracking-wider">
                Exam
              </th>
              <th className="px-2 py-1.5 text-left text-[10px] font-semibold text-text-primary uppercase tracking-wider">
                Total
              </th>
              <th className="px-2 py-1.5 text-left text-[10px] font-semibold text-text-primary uppercase tracking-wider">
                Grade
              </th>
              <th className="px-2 py-1.5 text-left text-[10px] font-semibold text-text-primary uppercase tracking-wider">
                Remark
              </th>
              {withAction && (
                <th className="px-2 py-1.5 text-left text-[10px] font-semibold text-text-primary uppercase tracking-wider">
                  Action
                </th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            <AnimatePresence mode="wait">
              {/* Existing Results */}
              {displayedResults.map((result, index) => {
                const test1 = result.test1;
                const test2 = result.test2;
                const exam = result.exam;
                const total = getTotal({ test1, test2, exam });
                const grade = getGrade(total);
                const remark = getRemark(grade);

                return (
                  <motion.tr
                    key={result.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="hover:bg-surface-secondary transition-colors"
                  >
                    <td className="px-2 py-1.5 text-[11px] text-text-secondary">
                      {index + 1}
                    </td>
                    <td className="px-2 py-1.5 text-[11px] font-medium text-text-primary">
                      {result.student?.user?.fullName || "N/A"}
                    </td>
                    <td className="px-2 py-1.5 text-[11px] text-text-secondary">
                      {result.student?.user?.identifier || "N/A"}
                    </td>
                    <td className="px-1 py-1.5">
                      <input
                        type="number"
                        value={test1 || ""}
                        className={`w-14 px-1 py-0.5 rounded bg-surface text-text-primary focus:outline-none focus:ring-1 focus:ring-primary text-[11px] `}
                        placeholder="CA 1"
                        min="0"
                        max="20"
                      />
                    </td>
                    <td className="px-1 py-1.5">
                      <input
                        type="number"
                        value={test2 || ""}
                        className={`w-14 px-1 py-0.5 rounded bg-surface text-text-primary focus:outline-none focus:ring-1 focus:ring-primary text-[11px]`}
                        placeholder="CA 2"
                        min="0"
                        max="20"
                      />
                    </td>
                    <td className="px-1 py-1.5">
                      <input
                        type="number"
                        value={exam || ""}
                        disabled={true}
                        className={`w-14 px-1 py-0.5 rounded bg-surface text-text-primary focus:outline-none focus:ring-1 focus:ring-primary text-[11px]

                                `}
                        placeholder="Exam"
                        min="0"
                        max="60"
                      />
                    </td>
                    <td className="px-2 py-1.5 text-[11px] font-semibold text-text-primary">
                      {total}
                    </td>
                    <td className="px-2 py-1.5">
                      <span
                        className={`inline-flex px-1.5 py-0.5 rounded-full text-[9px] font-medium ${
                          grade === "A" || grade === "B"
                            ? "bg-green-500/10 text-green-500"
                            : grade === "C" || grade === "D"
                              ? "bg-blue-500/10 text-blue-500"
                              : grade === "E"
                                ? "bg-yellow-500/10 text-yellow-500"
                                : "bg-red-500/10 text-red-500"
                        }`}
                      >
                        {grade}
                      </span>
                    </td>
                    <td className="px-2 py-1.5 text-[11px] text-text-secondary">
                      {remark}
                    </td>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ResultTable;
