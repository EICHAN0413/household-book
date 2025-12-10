import React from 'react';
import { Container, Typography, Paper, Button, Box, List, ListItem, ListItemText, Divider } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const AppInfo: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Container maxWidth="md">
      <Paper elevation={3} sx={{ p: 4, mt: 4 }}>
        <Typography variant="h4" gutterBottom>アプリ情報</Typography>
        
        <Box sx={{ my: 3, textAlign: 'center' }}>
          <Typography variant="h5" color="primary">家計簿アプリ</Typography>
          <Typography variant="body1">Version 1.0.0</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            © 2025 Household Book App
          </Typography>
        </Box>

        <List sx={{ bgcolor: '#f9f9f9', borderRadius: 1 }}>
          <ListItem>
            <ListItemText primary="利用規約" secondary="利用規約の内容がここに表示されます..." />
          </ListItem>
          <Divider />
          <ListItem>
            <ListItemText primary="プライバシーポリシー" secondary="個人情報の取り扱いについては..." />
          </ListItem>
          <Divider />
          <ListItem>
            <ListItemText primary="お問い合わせ" secondary="contact@example.com" />
          </ListItem>
        </List>

        <Box sx={{ mt: 4 }}>
          <Button variant="outlined" onClick={() => navigate('/settings')}>戻る</Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default AppInfo;