import { useEffect, useState } from 'react';
import {
  Box, Card, Chip, CircularProgress, LinearProgress, Skeleton, Typography,
} from '@mui/material';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import TaskAltRoundedIcon from '@mui/icons-material/TaskAltRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import api, { getErrorMessage } from '../../api/axios';
import { useNotify } from '../../context/NotifyContext';
import { colorFor, formatDate } from '../../utils/format';
import { letterGrade, scoreTone } from '../../utils/marks';
import WelcomeBanner from '../../components/WelcomeBanner';
import StatTile from '../../components/StatTile';

export default function StudentDashboard() {
  const notify = useNotify();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/student/marks')
      .then((res) => setData(res.data.data))
      .catch((err) => {
        notify(getErrorMessage(err), 'error');
        setData({ marks: [], summary: { enrolledSubjects: 0, gradedSubjects: 0, average: null }, notYetGraded: [] });
      });
  }, [notify]);

  const ready = data !== null;
  const avg = data?.summary.average;
  const best = data?.marks.length ? Math.max(...data.marks.map((m) => m.marks)) : null;

  const tiles = [
    { label: 'Enrolled subjects', value: ready ? data.summary.enrolledSubjects : undefined, icon: <MenuBookOutlinedIcon />, gradient: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', glow: 'rgba(37,99,235,0.35)' },
    { label: 'Subjects graded', value: ready ? data.summary.gradedSubjects : undefined, icon: <TaskAltRoundedIcon />, gradient: 'linear-gradient(135deg, #34d399, #059669)', glow: 'rgba(5,150,105,0.35)' },
    { label: 'Average mark', value: ready ? (avg ?? '—') : undefined, icon: <TrendingUpRoundedIcon />, gradient: 'linear-gradient(135deg, #22d3ee, #0891b2)', glow: 'rgba(8,145,178,0.35)' },
    { label: 'Best score', value: ready ? (best ?? '—') : undefined, icon: <EmojiEventsOutlinedIcon />, gradient: 'linear-gradient(135deg, #fbbf24, #f59e0b)', glow: 'rgba(245,158,11,0.4)' },
  ];

  const avgTone = avg !== null && avg !== undefined ? scoreTone(avg) : null;

  return (
    <>
      <WelcomeBanner subtitle="Your marks and progress at a glance." />

      <Box sx={{ display: 'grid', gap: 3, mb: 3.5, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' } }}>
        {tiles.map((t) => <StatTile key={t.label} {...t} />)}
      </Box>

      {!ready && <Skeleton variant="rounded" height={300} sx={{ borderRadius: 5 }} />}

      {ready && data.summary.enrolledSubjects === 0 && (
        <Card sx={{ py: 8, textAlign: 'center' }}>
          <Box sx={{ width: 72, height: 72, borderRadius: '50%', bgcolor: '#eaf2ff', color: 'primary.main', display: 'grid', placeItems: 'center', mx: 'auto', mb: 2 }}>
            <SchoolOutlinedIcon sx={{ fontSize: 36 }} />
          </Box>
          <Typography variant="h6">You are not enrolled in any subjects yet</Typography>
          <Typography color="text.secondary">An administrator needs to add you to a grade.</Typography>
        </Card>
      )}

      {ready && data.summary.enrolledSubjects > 0 && (
        <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' }, alignItems: 'start' }}>
          {/* Marks list */}
          <Card sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>My results</Typography>

            {data.marks.length === 0 && (
              <Typography color="text.secondary" sx={{ py: 3 }}>No marks have been recorded yet.</Typography>
            )}

            {data.marks.map((m) => {
              const tone = scoreTone(m.marks);
              const c = colorFor(m.subject.name);
              return (
                <Box key={m._id} sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 2, borderBottom: '1px solid #f0f4fc', '&:last-of-type': { borderBottom: 0 } }}>
                  <Box sx={{ width: 46, height: 46, borderRadius: 3, display: 'grid', placeItems: 'center', bgcolor: `${c}22`, color: c, flexShrink: 0 }}>
                    <MenuBookOutlinedIcon />
                  </Box>
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.8, gap: 1 }}>
                      <Typography fontWeight={700} noWrap>{m.subject.name}</Typography>
                      <Chip size="small" label={`${m.marks} · ${letterGrade(m.marks)}`} sx={{ bgcolor: tone.bg, color: tone.color }} />
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={m.marks}
                      sx={{ height: 8, borderRadius: 4, bgcolor: '#eef2fb', '& .MuiLinearProgress-bar': { bgcolor: tone.bar, borderRadius: 4 } }}
                    />
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.7 }}>
                      {m.grade?.gradeName} · {m.teacher?.name} · {formatDate(m.updatedAt)}
                    </Typography>
                  </Box>
                </Box>
              );
            })}
          </Card>

          {/* Average ring + pending subjects */}
          <Box sx={{ display: 'grid', gap: 3 }}>
            <Card sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="h6" sx={{ mb: 2 }}>Overall average</Typography>
              <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                <CircularProgress variant="determinate" value={100} size={150} thickness={4.5} sx={{ color: '#eef2fb' }} />
                <CircularProgress
                  variant="determinate"
                  value={avg ?? 0}
                  size={150}
                  thickness={4.5}
                  sx={{ position: 'absolute', left: 0, color: avgTone?.bar || '#cbd5e1', '& .MuiCircularProgress-circle': { strokeLinecap: 'round' } }}
                />
                <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
                  <Box>
                    <Typography variant="h4" lineHeight={1}>{avg ?? '—'}</Typography>
                    {avg !== null && avg !== undefined && (
                      <Typography fontWeight={700} sx={{ color: avgTone.color }}>{letterGrade(avg)}</Typography>
                    )}
                  </Box>
                </Box>
              </Box>
            </Card>

            <Card sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 1.5 }}>Not graded yet</Typography>
              {data.notYetGraded.length === 0 ? (
                <Typography variant="body2" color="text.secondary">All your subjects have marks. 🎉</Typography>
              ) : (
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {data.notYetGraded.map((s) => (
                    <Chip key={s._id} label={s.name} sx={{ bgcolor: '#f1f5f9', color: 'text.secondary' }} />
                  ))}
                </Box>
              )}
            </Card>
          </Box>
        </Box>
      )}
    </>
  );
}