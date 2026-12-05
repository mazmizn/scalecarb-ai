'use client';

import React, { createContext, useContext, useState } from 'react';
import {
  BatchStatus,
  ExperimentBatch,
  INITIAL_BATCHES,
  INITIAL_NOTIFICATIONS,
  INITIAL_RAW_MATERIALS,
  RawMaterialSample,
  ResearchNotification,
} from '@/lib/scalecarb-data';

interface ScalecarbContextValue {
  batches: ExperimentBatch[];
  rawMaterials: RawMaterialSample[];
  notifications: ResearchNotification[];
  activeBatchId: string;
  setActiveBatchId: (id: string) => void;
  addRawMaterialEvaluation: (sample: RawMaterialSample) => void;
  updateBatchLabScore: (batchId: string, labScore: number) => void;
  addOptimizedBatch: (batch: ExperimentBatch) => void;
  markAllNotificationsRead: () => void;
}

const ScalecarbContext = createContext<ScalecarbContextValue | null>(null);

export function ScalecarbProvider({ children }: { children: React.ReactNode }) {
  const [batches, setBatches] = useState<ExperimentBatch[]>(INITIAL_BATCHES);
  const [rawMaterials, setRawMaterials] = useState<RawMaterialSample[]>(INITIAL_RAW_MATERIALS);
  const [notifications, setNotifications] = useState<ResearchNotification[]>(INITIAL_NOTIFICATIONS);
  const [activeBatchId, setActiveBatchId] = useState<string>('SC-2026-048');

  const addRawMaterialEvaluation = (sample: RawMaterialSample) => {
    setRawMaterials((prev) => {
      const exists = prev.some((item) => item.id === sample.id);
      if (exists) {
        return prev.map((item) => (item.id === sample.id ? sample : item));
      }
      return [sample, ...prev];
    });
  };

  const updateBatchLabScore = (batchId: string, labScore: number) => {
    setBatches((prev) =>
      prev.map((batch) => {
        if (batch.id !== batchId) return batch;
        const delta = Math.abs(batch.aiScore - labScore);
        let status: BatchStatus = 'On Target';
        if (delta > 3.0 || labScore < 75) {
          status = 'Potential Deviation';
        }
        return {
          ...batch,
          labScore,
          status,
        };
      })
    );
  };

  const addOptimizedBatch = (batch: ExperimentBatch) => {
    setBatches((prev) => {
      const exists = prev.some((b) => b.id === batch.id);
      if (exists) {
        return prev.map((b) => (b.id === batch.id ? batch : b));
      }
      return [batch, ...prev];
    });
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: `Simulasi Optimasi ${batch.id}`,
        description: `Rekomendasi ${batch.tempC}°C · ${batch.timeMin} mnt · Fe ${batch.catalystFePct}% (${batch.aiScore}/100).`,
        time: 'Baru saja',
        href: '/ai-optimization',
        unread: true,
      },
      ...prev,
    ]);
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  return (
    <ScalecarbContext.Provider
      value={{
        batches,
        rawMaterials,
        notifications,
        activeBatchId,
        setActiveBatchId,
        addRawMaterialEvaluation,
        updateBatchLabScore,
        addOptimizedBatch,
        markAllNotificationsRead,
      }}
    >
      {children}
    </ScalecarbContext.Provider>
  );
}

export function useScalecarb() {
  const context = useContext(ScalecarbContext);
  if (!context) {
    throw new Error('useScalecarb must be used within a ScalecarbProvider');
  }
  return context;
}
