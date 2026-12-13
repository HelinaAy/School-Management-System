import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Avatar, Box, Button, Card, Skeleton, Typography } from '@mui/material';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import ClassOutlinedIcon from '@mui/icons-material/ClassOutlined';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import api, { getErrorMessage } from '../../api/axios';
import { useNotify } from '../../context/NotifyContext';
import { colorFor, formatDate, initials } from '../../utils/format';
import WelcomeBanner from '../../components/WelcomeBanner';
import { SHADOW } from '../../theme';

const STATS = [
  { key: 'teachers', label: 'Teachers', url: '/teachers', to: '/admin/teachers', icon: <BadgeOutlinedIcon />, gradient: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', glow: 'rgba(37,99,235,0.35)' },
  { key: 'students', label: 'Students', url: '/students', to: '/admin/students', icon: <GroupsOutlinedIcon />, gradient: 'linear-gradient(135deg, #22d3ee, #0891b2)', glow: 'rgba(8,145,178,0.35)' },
  { key: 'subjects', label: 'Subjects', url: '/subjects', to: '/admin/subjects', icon: <MenuBookOutlinedIcon />, gradient: 'linear-gradient(135deg, #34d399, #059669)', glow: 'rgba(5,150,105,0.35)' },
  { key: 'grades', label: 'Grades', url: '/grades', to: '/admin/grades', icon: <ClassOutlinedIcon />, gradient: 'linear-gradient(135deg, #fbbf24, #f59e0b)', glow: 'rgba(245,158,11,0.4)' },
];

function StatTile({ stat, value }) {
  return (
    <Card
      component={RouterLink}
      to={stat.to}
      sx={{
        position: 'relative', overflow: 'hidden', p: 3, color: '#fff', textDecoration: 'none',
        background: stat.gradient, boxShadow: `0 14px 28px ${stat.glow}`,
        transition: 'transform .25s ease, box-shadow .25s ease',
        '&:hover': { transform: 'translateY(-5px)', boxShadow: `0 20px 36px ${stat.glow}` },
      }}
    >
      <Box sx={{ position: 'absolute', right: -30, bottom: -40, width: 130, height: 130, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.14)' }} />
      <Box sx={{ position: 'absolute', right: 40, top: -30, width: 70, height: 70, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.1)' }} />

      <Box sx={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2.5 }}>
        <Box sx={{ width: 48, height: 48, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.22)', display: 'grid', placeItems: 'center' }}>
          {stat.icon}
        </Box>
        <ArrowOutwardRoundedIcon sx={{ opacity: 0.8 }} />
      </Box>

      <Box sx={{ position: 'relative' }}>
        {value === undefined ? (
          <Skeleton width={70} height={52} sx={{ bgcolor: 'rgba(255,255,255,0.3)' }} />
        ) : (
          <Typography variant="h3" sx={{ lineHeight: 1.1 }}>{value}</Typography>
        )}
        <Typography sx={{ opacity: 0.9, fontWeight: 500 }}>Total {stat.label.toLowerCase()}</Typography>
      </Box>
    </Card>
  );
}

function RecentCard({ title, items, to, loading }) {
  return (
    <Card sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">{title}</Typography>
        <Button component={RouterLink} to={to} size="small">View all</Button>
      </Box>

      {loading &&
        [1, 2, 3].map((i) => <Skeleton key={i} height={56} sx={{ borderRadius: 2 }} />)}

      {!loading && items.length === 0 && (
        <Typography color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>Nothing here yet.</Typography>
      )}

      {items.map((u) => (
        <Box
          key={u._id}
          sx={{
            display: 'flex', alignItems: 'center', gap: 1.5, p: 1.2, borderRadius: 3,
            '&:hover': { bgcolor: '#f6f9ff' },
          }}
        >
          <Avatar sx={{ bgcolor: colorFor(u.name), width: 42, height: 42, fontSize: 15, fontWeight: 700 }}>
            {initials(u.name)}
          </Avatar>
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography noWrap fontWeight={700} fontSize={14.5}>{u.name}</Typography>
            <Typography noWrap variant="body2" color="text.secondary">{u.email}</Typography>
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
            {formatDate(u.createdAt)}
          </Typography>
        </Box>
      ))}
    </Card>
  );
}

export default function AdminDashboard() {
  const notify = useNotify();
  const [data, setData] = useState(null);

  useEffect(() => {
    Promise.all(STATS.map((s) => api.get(s.url, { params: { limit: 5 } })))
      .then((responses) => {
        const counts = {};
        const items = {};
        responses.forEach((r, i) => {
          counts[STATS[i].key] = r.data.data.pagination.total;
          items[STATS[i].key] = r.data.data.items;
        });
        setData({ counts, items });
      })
      .catch((err) => notify(getErrorMessage(err), 'error'));
  }, [notify]);

  return (
    <>
      <WelcomeBanner subtitle="Here is what is happening at your school today." />

      <Box
        sx={{
          display: 'grid', gap: 3, mb: 3.5,
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' },
        }}
      >
        {STATS.map((s) => (
          <StatTile key={s.key} stat={s} value={data?.counts[s.key]} />
        ))}
      </Box>

      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, 1fr)' } }}>
        <RecentCard title="Recently added students" items={data?.items.students || []} loading={!data} to="/admin/students" />
        <RecentCard title="Recently added teachers" items={data?.items.teachers || []} loading={!data} to="/admin/teachers" />
      </Box>
    </>
  );
}