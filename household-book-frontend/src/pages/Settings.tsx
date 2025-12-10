import React from 'react';
import { Container, Typography, List, ListItem, ListItemButton, ListItemText, ListItemIcon, Paper, Divider } from '@mui/material';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import CategoryIcon from '@mui/icons-material/Category';
import NotificationsIcon from '@mui/icons-material/Notifications';
import DataUsageIcon from '@mui/icons-material/DataUsage';
import InfoIcon from '@mui/icons-material/Info';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleItemClick = async (setting: string) => {
    switch (setting) {
      case 'アカウント':
        navigate('/settings/account');
        break;
      case 'カテゴリ':
        navigate('/settings/category');
        break;
        case '通知':
          navigate('/settings/notification');
          break;
        case 'データ':
          navigate('/settings/data');
          break;
        case '情報':
          navigate('/settings/information');
          break;
        case 'ログアウト':
        try {
          if (window.confirm('ログアウトしてもよろしいですか？')) {
            await logout();
            navigate('/login');
          }
        } catch (error) {
          console.error("Logout failed", error);
        }
        break;
      default:
        console.log(`${setting} clicked`);
    }
  };

  return (
    <Container maxWidth="md">
      <Paper elevation={3} sx={{ p: 4, mt: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography component="h1" variant="h4" gutterBottom>
          設定
        </Typography>

        <List component="nav" aria-label="設定メニュー" sx={{ width: '100%' }}>
          
          <ListItem disablePadding>
            <ListItemButton onClick={() => handleItemClick('アカウント')}>
              <ListItemIcon>
                <AccountCircleIcon />
              </ListItemIcon>
              <ListItemText primary="アカウント設定" secondary="ユーザー名、パスワード変更、アカウント削除" />
            </ListItemButton>
          </ListItem>

          <Divider />

          <ListItem disablePadding>
            <ListItemButton onClick={() => handleItemClick('カテゴリ')}>
              <ListItemIcon>
                <CategoryIcon />
              </ListItemIcon>
              <ListItemText primary="カテゴリ管理" secondary="カテゴリの追加、編集、削除" />
            </ListItemButton>
          </ListItem>

          <Divider />

          <ListItem disablePadding>
            <ListItemButton onClick={() => handleItemClick('通知')}>
              <ListItemIcon>
                <NotificationsIcon />
              </ListItemIcon>
              <ListItemText primary="通知設定" secondary="リマインダー通知のオン/オフ" />
            </ListItemButton>
          </ListItem>

          <Divider />

          <ListItem disablePadding>
            <ListItemButton onClick={() => handleItemClick('データ')}>
              <ListItemIcon>
                <DataUsageIcon />
              </ListItemIcon>
              <ListItemText primary="データ管理" secondary="データのインポート、エクスポート" />
            </ListItemButton>
          </ListItem>

          <Divider />

          <ListItem disablePadding>
            <ListItemButton onClick={() => handleItemClick('情報')}>
              <ListItemIcon>
                <InfoIcon />
              </ListItemIcon>
              <ListItemText primary="アプリ情報" secondary="バージョン情報、プライバシーポリシーなど" />
            </ListItemButton>
          </ListItem>

          <Divider />

          <ListItem disablePadding>
            <ListItemButton onClick={() => handleItemClick('ログアウト')}>
              <ListItemIcon>
                <ExitToAppIcon color="error" />
              </ListItemIcon>
              <ListItemText primary="ログアウト" primaryTypographyProps={{ color: 'error' }} />
            </ListItemButton>
          </ListItem>

        </List>
      </Paper>
    </Container>
  );
};

export default Settings;