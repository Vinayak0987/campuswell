import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../../components/AppIcon';

const ActivitySummary = () => {
  const recentActivities = [
    {
      type: 'mood',
      title: 'Mood Check-in',
      description: 'Logged feeling "Good" this morning',
      time: '2 hours ago',
      icon: 'Heart',
      color: 'text-green-500',
      bgColor: 'bg-green-50'
    },
    {
      type: 'resource',
      title: 'Self-Help Article',
      description: 'Read "Managing Exam Stress"',
      time: '1 day ago',
      icon: 'BookOpen',
      color: 'text-blue-500',
      bgColor: 'bg-blue-50'
    },
    {
      type: 'appointment',
      title: 'Counseling Session',
      description: 'Upcoming session with Dr. Sharma',
      time: 'Tomorrow 3:00 PM',
      icon: 'Calendar',
      color: 'text-purple-500',
      bgColor: 'bg-purple-50'
    }
  ];

  const weeklyStats = [
    {
      label: 'Mood Check-ins',
      value: '5',
      target: '7',
      percentage: 71,
      icon: 'TrendingUp',
      color: 'text-green-500'
    },
    {
      label: 'Resources Accessed',
      value: '8',
      target: '10',
      percentage: 80,
      icon: 'BookOpen',
      color: 'text-blue-500'
    },
    {
      label: 'Forum Interactions',
      value: '3',
      target: '5',
      percentage: 60,
      icon: 'MessageCircle',
      color: 'text-orange-500'
    }
  ];

  const upcomingEvents = [
    {
      title: 'Group Therapy Session',
      time: 'Today, 4:00 PM',
      type: 'session',
      icon: 'Users'
    },
    {
      title: 'Mindfulness Workshop',
      time: 'Tomorrow, 11:00 AM',
      type: 'workshop',
      icon: 'Brain'
    },
    {
      title: 'Peer Support Meeting',
      time: 'Friday, 2:00 PM',
      type: 'meeting',
      icon: 'Coffee'
    }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Recent Activity */}
      <div className="bg-card rounded-xl p-6 border border-border shadow-gentle">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-semibold text-lg text-foreground">
            Recent Activity
          </h3>
          <Link
            to="/student-dashboard"
            className="font-caption text-sm text-primary hover:underline"
          >
            View All
          </Link>
        </div>

        <div className="space-y-4">
          {recentActivities?.map((activity, index) => (
            <div key={index} className="flex items-start space-x-3 p-3 bg-muted/30 rounded-lg">
              <div className={`w-10 h-10 ${activity?.bgColor} rounded-full flex items-center justify-center`}>
                <Icon name={activity?.icon} size={18} className={activity?.color} />
              </div>
              <div className="flex-1">
                <h4 className="font-body font-medium text-foreground">
                  {activity?.title}
                </h4>
                <p className="font-caption text-sm text-text-secondary">
                  {activity?.description}
                </p>
                <span className="font-caption text-xs text-text-secondary">
                  {activity?.time}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Weekly Progress */}
      <div className="bg-card rounded-xl p-6 border border-border shadow-gentle">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-semibold text-lg text-foreground">
            This Week's Progress
          </h3>
          <div className="flex items-center space-x-1">
            <Icon name="TrendingUp" size={16} color="var(--color-success)" />
            <span className="font-caption text-xs text-success">
              Improving
            </span>
          </div>
        </div>

        <div className="space-y-4">
          {weeklyStats?.map((stat, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Icon name={stat?.icon} size={16} className={stat?.color} />
                  <span className="font-body text-sm text-foreground">
                    {stat?.label}
                  </span>
                </div>
                <span className="font-mono text-sm text-text-secondary">
                  {stat?.value}/{stat?.target}
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{ width: `${stat?.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 p-3 bg-primary/5 rounded-lg">
          <p className="font-caption text-sm text-primary">
            Great progress! You're building healthy habits. Keep it up!
          </p>
        </div>
      </div>
      {/* Upcoming Events */}
      <div className="lg:col-span-2 bg-card rounded-xl p-6 border border-border shadow-gentle">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-semibold text-lg text-foreground">
            Upcoming Events & Sessions
          </h3>
          <Link
            to="/appointment-booking"
            className="font-caption text-sm text-primary hover:underline"
          >
            Manage Appointments
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {upcomingEvents?.map((event, index) => (
            <div key={index} className="bg-muted/30 rounded-lg p-4 hover:bg-muted/50 transition-colors duration-200">
              <div className="flex items-center space-x-3 mb-2">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <Icon name={event?.icon} size={16} color="var(--color-primary)" />
                </div>
                <div className="flex-1">
                  <h4 className="font-body font-medium text-foreground text-sm">
                    {event?.title}
                  </h4>
                  <p className="font-caption text-xs text-text-secondary">
                    {event?.time}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-caption text-xs text-primary bg-primary/10 px-2 py-1 rounded">
                  {event?.type}
                </span>
                <Icon name="ArrowRight" size={14} color="var(--color-text-secondary)" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ActivitySummary;