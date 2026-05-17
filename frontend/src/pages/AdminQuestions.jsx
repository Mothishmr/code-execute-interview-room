import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, ChevronLeft, X, Search } from 'lucide-react';
import Navbar from '../components/Navbar';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import { getQuestions, createQuestion, updateQuestion, deleteQuestion, getQuestionFull } from '../api/problemsApi';
import { getDifficultyClass } from '../utils/formatters';
import { DIFFICULTIES, TAGS } from '../utils/constants';
import toast from 'react-hot-toast';

const defaultForm = {
  title: '', description: '', difficulty: 'Easy', tags: [],
  constraints: '', examples: [{ input: '', output: '', explanation: '' }],
  testCases: [{ input: '', expectedOutput: '', isHidden: false }],
  defaultCode: { javascript: '', python: '', cpp: '', java: '' },
};

const AdminQuestions = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, pages: 1 });
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const { data } = await getQuestions({ search, page, limit: 20 });
      setQuestions(data.questions);
      setMeta({ total: data.total, pages: data.pages });
    } catch { toast.error('Failed to load questions'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchQuestions(); }, [search, page]);

  const openCreate = () => { setEditId(null); setForm(defaultForm); setShowModal(true); };

  const openEdit = async (q) => {
    try {
      const { data } = await getQuestionFull(q._id);
      setForm({
        title: data.title, description: data.description, difficulty: data.difficulty,
        tags: data.tags || [], constraints: data.constraints || '',
        examples: data.examples?.length ? data.examples : defaultForm.examples,
        testCases: data.testCases?.length ? data.testCases : defaultForm.testCases,
        defaultCode: { ...defaultForm.defaultCode, ...data.defaultCode },
      });
      setEditId(q._id);
      setShowModal(true);
    } catch { toast.error('Failed to load question'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this question?')) return;
    try {
      await deleteQuestion(id);
      toast.success('Question deleted');
      fetchQuestions();
    } catch { toast.error('Failed to delete'); }
  };

  const handleSave = async () => {
    if (!form.title || !form.description || !form.difficulty) {
      return toast.error('Title, description, and difficulty are required');
    }
    setSaving(true);
    try {
      if (editId) {
        await updateQuestion(editId, form);
        toast.success('Question updated');
      } else {
        await createQuestion(form);
        toast.success('Question created');
      }
      setShowModal(false);
      fetchQuestions();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally { setSaving(false); }
  };

  const updateExample = (i, field, val) => {
    const examples = [...form.examples];
    examples[i] = { ...examples[i], [field]: val };
    setForm({ ...form, examples });
  };

  const updateTestCase = (i, field, val) => {
    const testCases = [...form.testCases];
    testCases[i] = { ...testCases[i], [field]: val };
    setForm({ ...form, testCases });
  };

  const toggleTag = (tag) => {
    setForm((f) => ({
      ...f,
      tags: f.tags.includes(tag) ? f.tags.filter((t) => t !== tag) : [...f.tags, tag],
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center gap-4">
          <Link to="/admin" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Manage Questions</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-0.5">{meta.total} questions total</p>
          </div>
          <button onClick={openCreate} className="btn-primary">
            <Plus className="w-4 h-4" />
            Add Question
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search questions..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="input-field pl-9"
          />
        </div>

        <div className="card overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20"><LoadingSpinner size="lg" /></div>
          ) : questions.length === 0 ? (
            <div className="text-center py-16 text-gray-500 dark:text-gray-400">
              No questions found.{' '}
              <button onClick={openCreate} className="text-blue-600 dark:text-blue-400 hover:underline">Add one</button>.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                  <th className="text-left py-3 px-4 font-semibold text-gray-600 dark:text-gray-400">Title</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600 dark:text-gray-400">Difficulty</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600 dark:text-gray-400 hidden md:table-cell">Tags</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600 dark:text-gray-400 hidden md:table-cell">Test Cases</th>
                  <th className="py-3 px-4" />
                </tr>
              </thead>
              <tbody>
                {questions.map((q) => (
                  <tr key={q._id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="py-3 px-4">
                      <div className="font-medium text-gray-900 dark:text-gray-100">{q.title}</div>
                      <div className="text-xs text-gray-400 font-mono">{q.slug}</div>
                    </td>
                    <td className="py-3 px-4"><span className={getDifficultyClass(q.difficulty)}>{q.difficulty}</span></td>
                    <td className="py-3 px-4 hidden md:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {q.tags?.slice(0, 3).map((t) => (
                          <span key={t} className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs rounded">
                            {t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-500 hidden md:table-cell">{q.testCases?.length || 0}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1 justify-end">
                        <button onClick={() => openEdit(q)} className="p-1.5 rounded text-gray-400 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/20 transition-colors">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(q._id)} className="p-1.5 rounded text-gray-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {meta.pages > 1 && (
          <div className="flex items-center justify-center gap-2">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary px-3 py-1.5 text-sm disabled:opacity-40">Previous</button>
            <span className="text-sm text-gray-600 dark:text-gray-400">Page {page} of {meta.pages}</span>
            <button onClick={() => setPage((p) => Math.min(meta.pages, p + 1))} disabled={page === meta.pages} className="btn-secondary px-3 py-1.5 text-sm disabled:opacity-40">Next</button>
          </div>
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editId ? 'Edit Question' : 'Add Question'} size="xl">
        <div className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title *</label>
              <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Two Sum" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Difficulty *</label>
              <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })} className="input-field">
                {DIFFICULTIES.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description *</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={5} className="input-field font-mono text-xs resize-none" placeholder="Problem description..." />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Constraints</label>
            <textarea value={form.constraints} onChange={(e) => setForm({ ...form, constraints: e.target.value })} rows={2} className="input-field font-mono text-xs resize-none" placeholder="1 <= n <= 10^5" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Tags</label>
            <div className="flex flex-wrap gap-1.5">
              {TAGS.map((tag) => (
                <button key={tag} type="button" onClick={() => toggleTag(tag)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                    form.tags.includes(tag)
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Examples</label>
              <button type="button" onClick={() => setForm({ ...form, examples: [...form.examples, { input: '', output: '', explanation: '' }] })} className="text-xs text-blue-600 dark:text-blue-400 hover:underline">+ Add</button>
            </div>
            {form.examples.map((ex, i) => (
              <div key={i} className="mb-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-500">Example {i + 1}</span>
                  {form.examples.length > 1 && (
                    <button type="button" onClick={() => setForm({ ...form, examples: form.examples.filter((_, j) => j !== i) })} className="text-gray-400 hover:text-red-500">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <input placeholder="Input" value={ex.input} onChange={(e) => updateExample(i, 'input', e.target.value)} className="input-field font-mono text-xs" />
                <input placeholder="Output" value={ex.output} onChange={(e) => updateExample(i, 'output', e.target.value)} className="input-field font-mono text-xs" />
                <input placeholder="Explanation (optional)" value={ex.explanation} onChange={(e) => updateExample(i, 'explanation', e.target.value)} className="input-field text-xs" />
              </div>
            ))}
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Test Cases</label>
              <button type="button" onClick={() => setForm({ ...form, testCases: [...form.testCases, { input: '', expectedOutput: '', isHidden: false }] })} className="text-xs text-blue-600 dark:text-blue-400 hover:underline">+ Add</button>
            </div>
            {form.testCases.map((tc, i) => (
              <div key={i} className="mb-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-500">Test Case {i + 1}</span>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 text-xs text-gray-500 cursor-pointer">
                      <input type="checkbox" checked={tc.isHidden} onChange={(e) => updateTestCase(i, 'isHidden', e.target.checked)} className="rounded" />
                      Hidden
                    </label>
                    {form.testCases.length > 1 && (
                      <button type="button" onClick={() => setForm({ ...form, testCases: form.testCases.filter((_, j) => j !== i) })} className="text-gray-400 hover:text-red-500">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <textarea placeholder="Input" value={tc.input} onChange={(e) => updateTestCase(i, 'input', e.target.value)} rows={2} className="input-field font-mono text-xs resize-none" />
                <textarea placeholder="Expected Output" value={tc.expectedOutput} onChange={(e) => updateTestCase(i, 'expectedOutput', e.target.value)} rows={2} className="input-field font-mono text-xs resize-none" />
              </div>
            ))}
          </div>

          <div className="flex gap-3 pt-2">
            <button onClick={() => setShowModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center">
              {saving ? 'Saving...' : editId ? 'Update Question' : 'Create Question'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminQuestions;
