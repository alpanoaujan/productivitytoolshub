const supabase = require('../lib/supabase');
const { authMiddleware } = require('../lib/auth');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();

  // Auth check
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

  // GET — fetch all notes
  if (req.method === 'GET') {
    try {
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (error) throw error;
      return res.status(200).json(data);
    } catch (err) {
      console.error('Notes GET error:', err);
      return res.status(500).json({ error: 'Failed to fetch notes' });
    }
  }

  // POST — create note
  if (req.method === 'POST') {
    try {
      const { title, content, color } = req.body;

      const { data, error } = await supabase
        .from('notes')
        .insert({
          user_id: user.id,
          title: title || 'Untitled',
          content: content || '',
          color: color || '#ffffff',
        })
        .select()
        .single();

      if (error) throw error;
      return res.status(201).json(data);
    } catch (err) {
      console.error('Notes POST error:', err);
      return res.status(500).json({ error: 'Failed to create note' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
};
