import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { StreakCounter } from "@/components/StreakCounter";
import { MilestoneProgress } from "@/components/MilestoneProgress";
import { DailyTasks } from "@/components/DailyTasks";
import { EmergencySupport } from "@/components/EmergencySupport";
import { DayTracker } from "@/components/DayTracker";
import { AnalyticsDashboard } from "@/components/AnalyticsDashboard";
import { ScientificInsights } from "@/components/ScientificInsights";
import { RewardsSystem } from "@/components/RewardsSystem";
import { VoiceInput } from "@/components/VoiceInput";
import { FocusTimer } from "@/components/FocusTimer";
import { PlayCircle, RotateCcw } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import confetti from "canvas-confetti";
import { format, differenceInCalendarDays } from "date-fns";

interface FocusSession {
  date: string;
  duration: number;
  tasksCompleted: number;
}

interface AppData {
  currentStreak: number;
  longestStreak: number;
  totalPoints: number;
  completedTasks: string[];
  completedDays: string[];
  focusSessions: FocusSession[];
  startDate: string;
  lastCheckIn: string;
}

const Index = () => {
  const [appData, setAppData] = useState<AppData>(() => {
    const saved = localStorage.getItem("productivityAppData");
    const defaultData: AppData = {
      currentStreak: 0,
      longestStreak: 0,
      totalPoints: 0,
      completedTasks: [],
      completedDays: [],
      focusSessions: [],
      startDate: new Date().toISOString(),
      lastCheckIn: new Date().toISOString(),
    };
    
    if (saved) {
      const parsed = JSON.parse(saved);
      // Merge with defaults to ensure all properties exist
      return {
        ...defaultData,
        ...parsed,
        focusSessions: parsed.focusSessions || [],
        completedDays: parsed.completedDays || [],
        completedTasks: parsed.completedTasks || [],
      };
    }
    return defaultData;
  });

  const [hasStarted, setHasStarted] = useState(() => {
    return localStorage.getItem("hasStarted") === "true";
  });

  useEffect(() => {
    localStorage.setItem("productivityAppData", JSON.stringify(appData));
  }, [appData]);

  useEffect(() => {
    // Check if it's a new day and reset tasks
    const lastCheckIn = new Date(appData.lastCheckIn);
    const now = new Date();
    
    if (lastCheckIn.toDateString() !== now.toDateString()) {
      setAppData(prev => ({
        ...prev,
        completedTasks: [],
        lastCheckIn: now.toISOString(),
      }));
    }

    // Update streak based on completed days
    const today = format(now, 'yyyy-MM-dd');
    const completedDaysSet = new Set(appData.completedDays);
    
    // Calculate current streak from completed days
    let streak = 0;
    let checkDate = new Date(now);
    checkDate.setHours(0, 0, 0, 0);
    
    while (completedDaysSet.has(format(checkDate, 'yyyy-MM-dd'))) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    }
    
    if (streak !== appData.currentStreak) {
      setAppData(prev => ({
        ...prev,
        currentStreak: streak,
        longestStreak: Math.max(streak, prev.longestStreak),
      }));
    }
  }, []);

  const handleStart = () => {
    setHasStarted(true);
    localStorage.setItem("hasStarted", "true");
    
    // Epic celebration
    const duration = 3000;
    const end = Date.now() + duration;

    (function frame() {
      confetti({
        particleCount: 7,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#8B5CF6', '#06B6D4', '#10B981']
      });
      confetti({
        particleCount: 7,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#8B5CF6', '#06B6D4', '#10B981']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());

    toast({
      title: "Your Journey Begins! 🚀",
      description: "Today is day 1 of your transformation. Let's make it count!",
      duration: 5000,
    });
  };

  const handleTaskComplete = (taskId: string) => {
    const task = [
      { id: "checkin", points: 10 },
      { id: "exercise", points: 20 },
      { id: "meditation", points: 15 },
      { id: "cold-shower", points: 15 },
      { id: "reading", points: 20 },
      { id: "creative", points: 25 },
    ].find(t => t.id === taskId);

    if (task) {
      setAppData(prev => ({
        ...prev,
        completedTasks: [...prev.completedTasks, taskId],
        totalPoints: prev.totalPoints + task.points,
      }));

      toast({
        title: "Task Complete! 🎉",
        description: `+${task.points} points earned!`,
        duration: 3000,
      });
    }
  };

  const handleDayComplete = (date: string) => {
    const today = format(new Date(), 'yyyy-MM-dd');
    
    if (appData.completedDays.includes(date)) {
      // Remove the day if already completed (toggle off)
      setAppData(prev => ({
        ...prev,
        completedDays: prev.completedDays.filter(d => d !== date),
      }));
      toast({
        title: "Day Unmarked",
        description: "Stay strong! You can mark it complete when you succeed.",
        duration: 3000,
      });
      return;
    }

    // Add the completed day
    const newCompletedDays = [...appData.completedDays, date].sort();
    
    // Recalculate streak
    let streak = 0;
    let checkDate = new Date();
    checkDate.setHours(0, 0, 0, 0);
    const completedSet = new Set(newCompletedDays);
    
    while (completedSet.has(format(checkDate, 'yyyy-MM-dd'))) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    }

    const newLongest = Math.max(streak, appData.longestStreak);

    setAppData(prev => ({
      ...prev,
      completedDays: newCompletedDays,
      currentStreak: streak,
      longestStreak: newLongest,
      lastCheckIn: new Date().toISOString(),
    }));

    // Epic celebration for completing today
    if (date === today) {
      const duration = 2500;
      const end = Date.now() + duration;

      (function frame() {
        confetti({
          particleCount: 5,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#8B5CF6', '#EC4899', '#06B6D4', '#10B981']
        });
        confetti({
          particleCount: 5,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#8B5CF6', '#EC4899', '#06B6D4', '#10B981']
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      }());
    }

    toast({
      title: date === today ? "Today Complete! 🔥" : "Day Marked Complete! ✅",
      description: `Streak: ${streak} days! You're crushing it!`,
      duration: 5000,
    });
  };

  const handleFocusSessionComplete = (duration: number, tasksCompleted: number) => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const newSession: FocusSession = {
      date: today,
      duration,
      tasksCompleted
    };

    setAppData(prev => ({
      ...prev,
      focusSessions: [...(prev.focusSessions || []), newSession]
    }));
  };

  const handlePointsEarned = (points: number) => {
    setAppData(prev => ({
      ...prev,
      totalPoints: prev.totalPoints + points
    }));
  };

  const handleVoiceTranscript = (text: string) => {
    toast({
      title: "Voice Input Captured",
      description: text,
      duration: 4000,
    });
  };

  const handleReset = () => {
    if (confirm("Are you sure you want to reset? This will clear all your progress.")) {
      setAppData({
        currentStreak: 0,
        longestStreak: 0,
        totalPoints: 0,
        completedTasks: [],
        completedDays: [],
        focusSessions: [],
        startDate: new Date().toISOString(),
        lastCheckIn: new Date().toISOString(),
      });
      setHasStarted(false);
      localStorage.removeItem("hasStarted");
      toast({
        title: "Reset Complete",
        description: "Fresh start! You got this 💪",
      });
    }
  };

  if (!hasStarted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-background">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl"
        >
          <motion.div
            animate={{ 
              scale: [1, 1.05, 1],
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="mb-8"
          >
            <h1 className="text-6xl md:text-7xl font-bold bg-gradient-hero bg-clip-text text-transparent mb-4">
              Phoenix Rising
            </h1>
            <p className="text-2xl md:text-3xl text-primary font-semibold mb-2">
              Transform Your Life
            </p>
          </motion.div>

          <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
            This is your moment of rebirth. Every great journey starts with a single step. 
            Today, you choose to become the person you're meant to be—stronger, focused, and unstoppable.
          </p>

          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              onClick={handleStart}
              size="lg"
              className="bg-gradient-hero text-primary-foreground text-xl px-12 py-6 rounded-xl shadow-glow hover:shadow-xl transition-all"
            >
              <PlayCircle className="w-6 h-6 mr-2" />
              Begin Your Transformation
            </Button>
          </motion.div>

          <p className="text-sm text-muted-foreground mt-8 italic">
            "The best time to plant a tree was 20 years ago. The second best time is now." 🌱
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-hero bg-clip-text text-transparent">
                Phoenix Rising
              </h1>
              <p className="text-muted-foreground mt-2">Your transformation journey 🚀</p>
            </div>
            <div className="flex items-center gap-2">
              <VoiceInput onTranscript={handleVoiceTranscript} />
              <Button
                onClick={handleReset}
                variant="outline"
                size="sm"
                className="text-xs"
              >
                <RotateCcw className="w-3 h-3 mr-1" />
                Reset
              </Button>
            </div>
          </div>
        </motion.div>

        <StreakCounter
          currentStreak={appData.currentStreak}
          longestStreak={appData.longestStreak}
          totalPoints={appData.totalPoints}
        />

        <div className="mb-8">
          <DayTracker
            completedDays={appData.completedDays}
            onDayComplete={handleDayComplete}
            startDate={appData.startDate}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <MilestoneProgress currentStreak={appData.currentStreak} />
          <DailyTasks
            completedTasks={appData.completedTasks}
            onTaskComplete={handleTaskComplete}
          />
        </div>

        <div className="mb-8">
          <FocusTimer
            onSessionComplete={handleFocusSessionComplete}
            onPointsEarned={handlePointsEarned}
          />
        </div>

        <div className="space-y-8 mb-8">
          <RewardsSystem
            currentStreak={appData.currentStreak}
            longestStreak={appData.longestStreak}
            totalPoints={appData.totalPoints}
            focusSessionsCompleted={(appData.focusSessions || []).length}
          />
          
          <AnalyticsDashboard
            completedDays={appData.completedDays || []}
            focusSessions={appData.focusSessions || []}
            totalPoints={appData.totalPoints}
          />

          <ScientificInsights currentStreak={appData.currentStreak} />
        </div>

        <EmergencySupport />

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center mt-8"
        >
          <p className="text-sm text-muted-foreground">
            Click on today's box above to mark it complete when you've stayed clean for 24 hours
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Index;
