import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation, useSearchParams, useNavigate } from 'react-router-dom';
import {
  AppBar, Toolbar, Typography, Button, Box, CssBaseline, CircularProgress,
  IconButton, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Avatar, Divider
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu'; 
import HomeIcon from '@mui/icons-material/Home';
import ListAltIcon from '@mui/icons-material/ListAlt';
import CreateIcon from '@mui/icons-material/Create';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';

import Home from './pages/Home';
import TransactionList from './pages/TransactionList';
import TransactionForm from './pages/TransactionForm';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import AccountSettings from './pages/settings/AccountSettings';
import CategorySettings from './pages/settings/CategorySettings';
import NotificationSettings from './pages/settings/NotificationSettings';
import DataManagement from './pages/settings/DataManagement';
import AppInformation from './pages/settings/AppInformation';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { userApi } from './services/api';
import type { UserProfile } from './types';

const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

const PublicOnly: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const [searchParams] = useSearchParams();
  const isVerified = searchParams.get('verified') === 'true';

  if (isLoading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>;
  }

  if (isAuthenticated && !isVerified) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

// ナビゲーションバー
const NavBar: React.FC = () => {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  
  // ドロワー（メニュー）の開閉状態
  const [drawerOpen, setDrawerOpen] = useState(false);
  // ログインユーザー情報
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  // ログイン中はユーザー情報を取得して表示する
  useEffect(() => {
    const fetchMe = async () => {
      if (isAuthenticated) {
        try {
          const data = await userApi.getMe();
          setUserProfile(data);
        } catch (error) {
          console.error("Failed to fetch user profile", error);
        }
      } else {
        setUserProfile(null);
      }
    };
    fetchMe();
  }, [isAuthenticated]);

  const toggleDrawer = (open: boolean) => (event: React.KeyboardEvent | React.MouseEvent) => {
    if (
      event.type === 'keydown' &&
      ((event as React.KeyboardEvent).key === 'Tab' || (event as React.KeyboardEvent).key === 'Shift')
    ) {
      return;
    }
    setDrawerOpen(open);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // メニューの中身
  const menuList = (
    <Box sx={{ width: 250 }} role="presentation" onClick={toggleDrawer(false)} onKeyDown={toggleDrawer(false)}>
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, bgcolor: '#f5f5f5' }}>
        <Avatar src={userProfile?.avatarBase64}>
          {!userProfile?.avatarBase64 && <AccountCircleIcon />}
        </Avatar>
        <Typography variant="subtitle1" noWrap>
          {userProfile?.username || 'ゲスト'}
        </Typography>
      </Box>
      <Divider />
      <List>
        <ListItem disablePadding>
          <ListItemButton onClick={() => navigate('/home')}>
            <ListItemIcon><HomeIcon /></ListItemIcon>
            <ListItemText primary="ホーム" />
          </ListItemButton>
        </ListItem>
        <ListItem disablePadding>
          <ListItemButton onClick={() => navigate('/transactionList')}>
            <ListItemIcon><ListAltIcon /></ListItemIcon>
            <ListItemText primary="一覧" />
          </ListItemButton>
        </ListItem>
        <ListItem disablePadding>
          <ListItemButton onClick={() => navigate('/add-transaction')}>
            <ListItemIcon><CreateIcon /></ListItemIcon>
            <ListItemText primary="入力" />
          </ListItemButton>
        </ListItem>
        <ListItem disablePadding>
          <ListItemButton onClick={() => navigate('/settings')}>
            <ListItemIcon><SettingsIcon /></ListItemIcon>
            <ListItemText primary="設定" />
          </ListItemButton>
        </ListItem>
      </List>
      <Divider />
      <List>
        <ListItem disablePadding>
          <ListItemButton onClick={handleLogout}>
            <ListItemIcon><LogoutIcon color="error" /></ListItemIcon>
            <ListItemText primary="ログアウト" primaryTypographyProps={{ color: 'error' }} />
          </ListItemButton>
        </ListItem>
      </List>
    </Box>
  );

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          {/* 左側: ハンバーガーメニュー (ログイン時のみ) */}
          {isAuthenticated && (
            <IconButton
              size="large"
              edge="start"
              color="inherit"
              aria-label="menu"
              sx={{ mr: 2 }}
              onClick={toggleDrawer(true)}
            >
              <MenuIcon />
            </IconButton>
          )}

          {/* 中央: タイトル */}
          <Typography variant="h6" sx={{ flexGrow: 1, textDecoration: 'none', color: 'inherit' }} component={Link} to={isAuthenticated ? "/home" : "/login"}>
            家計簿アプリ
          </Typography>

          {/* 右側: ユーザー情報 (ログイン時のみ) */}
          {isAuthenticated ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {/* アイコン */}
              <Avatar 
                src={userProfile?.avatarBase64} 
                alt={userProfile?.username}
                sx={{ width: 32, height: 32, bgcolor: 'secondary.main', border: '1px solid white' }}
              >
                {!userProfile?.avatarBase64 && <AccountCircleIcon />}
              </Avatar>
            </Box>
          ) : (
            <Button color="inherit" component={Link} to="/login">ログイン</Button>
          )}
        </Toolbar>
      </AppBar>

      {/* ドロワー (サイドメニュー) */}
      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={toggleDrawer(false)}
      >
        {menuList}
      </Drawer>
    </>
  );
};

// ルート
function AppContent() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <NavBar />
      <Box component="main" sx={{ flexGrow: 1, bgcolor: '#f7f7f7', pb: 4 }}>
        <Routes>
          {/* 公開ルート */}
          <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
          <Route path="/register" element={<PublicOnly><Register /></PublicOnly>} />
          <Route path="/forgot-password" element={<PublicOnly><ForgotPassword /></PublicOnly>} />
          <Route path="/reset-password" element={<PublicOnly><ResetPassword /></PublicOnly>} />

          {/* 保護されたルート  */}
          <Route path="/" element={<RequireAuth><Home /></RequireAuth>} />
          <Route path="/home" element={<RequireAuth><Home /></RequireAuth>} />
          <Route path="/transactionList" element={<RequireAuth><TransactionList /></RequireAuth>} />
          <Route path="/add-transaction" element={<RequireAuth><TransactionForm /></RequireAuth>} />
          <Route path="/edit-transaction/:id" element={<RequireAuth><TransactionForm /></RequireAuth>} />
          <Route path="/settings" element={<RequireAuth><Settings /></RequireAuth>} />
          <Route path="/settings/account" element={<RequireAuth><AccountSettings /></RequireAuth>} />
          <Route path="/settings/category" element={<RequireAuth><CategorySettings /></RequireAuth>} />
          <Route path="/settings/notification" element={<RequireAuth><NotificationSettings /></RequireAuth>} />
          <Route path="/settings/data" element={<RequireAuth><DataManagement /></RequireAuth>} />
          <Route path="/settings/information" element={<RequireAuth><AppInformation /></RequireAuth>} />
        </Routes>
      </Box>
    </Box>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <CssBaseline />
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;