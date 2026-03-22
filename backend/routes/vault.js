const express = require('express');
const supabase = require('../db');
const auth = require('../middleware/authMiddleware');
const router = express.Router();

// GET /api/vault
// Returns all vault items for the authenticated user
router.get('/', auth, async (req, res) => {
    try {
        const { data: items, error } = await supabase
            .from('vault_items')
            .select('*')
            .eq('user_id', req.user.id)
            .order('created_at', { ascending: false });

        if (error) {
            throw error;
        }

        res.json(items || []);
    } catch (err) {
        console.error('Fetch vault items error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/vault
// Add a new vault item
router.post('/', auth, async (req, res) => {
    try {
        const { site_name, site_url, username_email, encrypted_data, iv, tag } = req.body;

        if (!site_name || !encrypted_data || !iv || !tag) {
            return res.status(400).json({ error: 'Missing required fields (site_name, encrypted_data, iv, tag)' });
        }

        const { data: newItem, error } = await supabase
            .from('vault_items')
            .insert([{ 
                user_id: req.user.id, 
                site_name, 
                site_url, 
                username_email, 
                encrypted_data, 
                iv, 
                tag 
            }])
            .select()
            .single();

        if (error) {
            throw error;
        }

        res.json(newItem);
    } catch (err) {
        console.error('Add vault item error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// DELETE /api/vault/:id
// Delete a vault item by ID
router.delete('/:id', auth, async (req, res) => {
    try {
        const { data: item, error: findError } = await supabase
            .from('vault_items')
            .select('user_id')
            .eq('id', req.params.id)
            .single();

        if (findError || !item) {
            return res.status(404).json({ error: 'Vault item not found' });
        }

        if (item.user_id !== req.user.id) {
            return res.status(401).json({ error: 'Not authorized' });
        }

        const { error: deleteError } = await supabase
            .from('vault_items')
            .delete()
            .eq('id', req.params.id);

        if (deleteError) {
            throw deleteError;
        }

        res.json({ msg: 'Vault item removed' });
    } catch (err) {
        console.error('Delete vault item error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
