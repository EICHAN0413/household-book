import React, { useState, useEffect } from 'react';
import { Container, Typography, Paper, Button, List, ListItem, ListItemText, IconButton, TextField, Box } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { useNavigate } from 'react-router-dom';
import { categoryApi } from '../../services/api';
import type { Category } from '../../types';

const CategorySettings: React.FC = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [newCategory, setNewCategory] = useState('');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const data = await categoryApi.getAll();
      setCategories(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    try {
      await categoryApi.add(newCategory);
      setNewCategory('');
      fetchCategories();
    } catch (err) {
      alert('追加に失敗しました');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('このカテゴリを削除しますか？')) return;
    try {
      await categoryApi.delete(id);
      fetchCategories();
    } catch (err) {
      alert('削除に失敗しました（使用中のカテゴリは削除できない場合があります）');
    }
  };

  return (
    <Container maxWidth="md">
      <Paper elevation={3} sx={{ p: 4, mt: 4 }}>
        <Typography variant="h4" gutterBottom>カテゴリ管理</Typography>
        
        <Box component="form" onSubmit={handleAdd} sx={{ display: 'flex', gap: 2, mb: 3 }}>
          <TextField 
            label="新しいカテゴリ" 
            size="small" 
            fullWidth 
            value={newCategory} 
            onChange={(e) => setNewCategory(e.target.value)} 
          />
          <Button type="submit" variant="contained">追加</Button>
        </Box>

        <List sx={{ bgcolor: '#f9f9f9', borderRadius: 1 }}>
          {categories.map((cat) => (
            <ListItem
              key={cat.id}
              secondaryAction={
                <IconButton edge="end" aria-label="delete" onClick={() => handleDelete(cat.id)}>
                  <DeleteIcon />
                </IconButton>
              }
            >
              <ListItemText primary={cat.name} />
            </ListItem>
          ))}
        </List>

        <Button variant="outlined" sx={{ mt: 3 }} onClick={() => navigate('/settings')}>
          戻る
        </Button>
      </Paper>
    </Container>
  );
};
export default CategorySettings;