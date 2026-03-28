import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Badge } from '@mui/material';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import LogoutIcon from '@mui/icons-material/Logout';
import { FiSun, FiMoon } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import logo from '../assets/gradlink-dark.png';

export const ThemedHeader = ({ navItems, onLogout, showThemeToggle = true, notifCount = 0, messageCount = 0 }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme, colors } = useTheme();

  const styles = {
    header: {
      background: colors.headerBg,
      borderBottom: `1px solid ${colors.border}`,
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      width: '100%',
    },
    container: {
      height: '64px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 40px',
      boxSizing: 'border-box',
    },
    logo: {
      height: '42px',
      cursor: 'pointer',
      objectFit: 'contain',
    },
    navCenter: {
      display: 'flex',
      alignItems: 'center',
      gap: '28px',
      color: colors.headerText,
      fontSize: '14px',
      fontWeight: 500,
      marginLeft: '40px',
    },
    rightMenu: {
      display: 'flex',
      alignItems: 'center',
      gap: '20px',
      color: colors.headerText,
    },
  };

  return (
    <header style={styles.header}>
      <div style={styles.container}>
        <img
          src={logo}
          alt="GradLink"
          style={styles.logo}
          onClick={() => navigate(navItems[0].path)}
        />

        <div style={styles.navCenter}>
          {navItems.map((item, index) => {
            const isActive = location.pathname === item.path;
            return (
              <span
                key={index}
                onClick={() => navigate(item.path)}
                style={{
                  cursor: 'pointer',
                  color: isActive ? '#5F9598' : colors.headerText,
                  fontWeight: isActive ? 600 : 500,
                  borderBottom: isActive ? '2px solid #5F9598' : '2px solid transparent',
                  paddingBottom: '4px',
                  transition: 'all 0.2s ease',
                }}
              >
                {item.label}
              </span>
            );
          })}
        </div>

        <div style={styles.rightMenu}>
          <Badge badgeContent={notifCount > 0 ? notifCount : null} color="error">
            <NotificationsNoneIcon style={{ color: colors.headerText, fontSize: '24px', cursor: 'pointer' }} />
          </Badge>

          <Badge badgeContent={messageCount > 0 ? messageCount : null} color="error">
            <ChatBubbleOutlineIcon style={{ color: colors.headerText, cursor: 'pointer', fontSize: '24px' }} />
          </Badge>

          {showThemeToggle && (
            <div onClick={toggleTheme} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
              {theme === 'light' ? <FiMoon size={22} color={colors.headerText} /> : <FiSun size={22} color={colors.headerText} />}
            </div>
          )}

          <LogoutIcon onClick={onLogout} style={{ color: colors.headerText, cursor: 'pointer', fontSize: '24px' }} />
        </div>
      </div>
    </header>
  );
};
