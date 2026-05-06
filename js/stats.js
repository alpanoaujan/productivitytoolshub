const supabase = require('../lib/supabase');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });

  let user;
  try {
    const { verifyToken } = require('../lib/auth');
    user = verifyToken(token);
  } catch {
    return res.status(403).json({ error: 'Invalid token' });
  }

  try {
    const [notesRes, tasksRes] = await Promise.all([
      supabase.from('notes').select('id', { count: 'exact' }).eq('user_id', user.id),
      supabase.from('tasks').select('id, done').eq('user_id', user.id),
    ]);

    const notes      = notesRes.count || 0;
    const tasks      = tasksRes.data  || [];
    const totalTasks = tasks.length;
    const doneTasks  = tasks.filter(t => t.done).length;

    return res.status(200).json({ notes, totalTasks, doneTasks });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch stats' });
  }
};
