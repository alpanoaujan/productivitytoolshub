const supabase = require('../lib/supabase');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });

  let user;
  try {
    const { verifyToken } = require('../lib/auth');
    user = verifyToken(token);
  } catch {
    return res.status(403).json({ error: 'Invalid token' });
  }

  // GET
  if (req.method === 'GET') {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return res.status(200).json(data);
    } catch (err) {
      return res.status(500).json({ error: 'Failed to fetch tasks' });
    }
  }

  // POST
  if (req.method === 'POST') {
    try {
      const { title, priority, due_date } = req.body;
      if (!title) return res.status(400).json({ error: 'Title required' });

      const { data, error } = await supabase
        .from('tasks')
        .insert({
          user_id: user.id,
          title,
          priority: priority || 'medium',
          due_date: due_date || null,
          done: false,
        })
        .select()
        .single();

      if (error) throw error;
      return res.status(201).json(data);
    } catch (err) {
      return res.status(500).json({ error: 'Failed to create task' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
};
