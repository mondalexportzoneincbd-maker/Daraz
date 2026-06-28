import express from 'express';
import mongoose from 'mongoose';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { promises as fs } from 'fs';

import adminAuth from '../middleware/adminAuth.js';
import { VisitorSession } from '../models/Visitor.js';

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDirectory = path.join(__dirname, '..', 'uploads');

const toMb = (bytes = 0) => Number((bytes / (1024 * 1024)).toFixed(2));

const getDirectorySize = async (dirPath) => {
    let totalSize = 0;

    try {
        const entries = await fs.readdir(dirPath, { withFileTypes: true });

        await Promise.all(entries.map(async (entry) => {
            const fullPath = path.join(dirPath, entry.name);
            if (entry.isDirectory()) {
                totalSize += await getDirectorySize(fullPath);
            } else if (entry.isFile()) {
                const fileStat = await fs.stat(fullPath);
                totalSize += fileStat.size;
            }
        }));
    } catch (error) {
        return 0;
    }

    return totalSize;
};

router.get('/health', adminAuth, async (_req, res) => {
    const startedAt = Date.now();

    try {
        const connectionStateMap = {
            0: 'disconnected',
            1: 'connected',
            2: 'connecting',
            3: 'disconnecting',
            99: 'uninitialized',
        };

        const dbReadyState = mongoose.connection.readyState;
        const dbStatus = connectionStateMap[dbReadyState] || 'unknown';

        let dbPingOk = false;
        let dbStats = null;

        if (dbReadyState === 1) {
            await mongoose.connection.db.admin().ping();
            dbPingOk = true;
            dbStats = await mongoose.connection.db.stats();
        }

        const uploadsSizeBytes = await getDirectorySize(uploadsDirectory);

        let fileSystem = null;
        if (typeof fs.statfs === 'function') {
            try {
                const stat = await fs.statfs(uploadsDirectory);
                const blockSize = stat.bsize || 0;
                const totalBytes = blockSize * Number(stat.blocks || 0);
                const freeBytes = blockSize * Number(stat.bavail || 0);

                fileSystem = {
                    totalMb: toMb(totalBytes),
                    freeMb: toMb(freeBytes),
                    usedMb: toMb(totalBytes - freeBytes),
                };
            } catch (_error) {
                fileSystem = null;
            }
        }

        const memory = process.memoryUsage();

        return res.json({
            success: true,
            generatedAt: new Date().toISOString(),
            latencyMs: Date.now() - startedAt,
            database: {
                status: dbStatus,
                ping: dbPingOk,
                collections: dbStats?.collections ?? 0,
                objects: dbStats?.objects ?? 0,
                dataSizeMb: toMb(dbStats?.dataSize ?? 0),
                storageSizeMb: toMb(dbStats?.storageSize ?? 0),
            },
            storage: {
                uploadDirectory: uploadsDirectory,
                uploadsUsedMb: toMb(uploadsSizeBytes),
                fileSystem,
            },
            server: {
                uptimeSec: Math.floor(process.uptime()),
                platform: process.platform,
                nodeVersion: process.version,
                cpuCores: os.cpus().length,
                loadAverage: os.loadavg(),
                totalMemoryMb: toMb(os.totalmem()),
                freeMemoryMb: toMb(os.freemem()),
                processMemoryMb: {
                    rss: toMb(memory.rss),
                    heapTotal: toMb(memory.heapTotal),
                    heapUsed: toMb(memory.heapUsed),
                    external: toMb(memory.external),
                },
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to get system health',
            error: error.message,
        });
    }
});

router.get('/traffic', adminAuth, async (_req, res) => {
    try {
        const now = new Date();
        const thirtyMinutesAgo = new Date(now.getTime() - (30 * 60 * 1000));
        const oneDayAgo = new Date(now.getTime() - (24 * 60 * 60 * 1000));

        const [perMinuteTraffic, topSources, activeVisitors, lastHourSessions] = await Promise.all([
            VisitorSession.aggregate([
                { $match: { lastActive: { $gte: thirtyMinutesAgo } } },
                {
                    $group: {
                        _id: {
                            minute: {
                                $dateToString: {
                                    format: '%Y-%m-%d %H:%M',
                                    date: '$lastActive',
                                },
                            },
                        },
                        visitors: { $sum: 1 },
                    },
                },
                { $sort: { '_id.minute': 1 } },
            ]),
            VisitorSession.aggregate([
                { $match: { firstVisit: { $gte: oneDayAgo } } },
                {
                    $group: {
                        _id: { $ifNull: ['$referrer', 'Direct'] },
                        visits: { $sum: 1 },
                    },
                },
                { $sort: { visits: -1 } },
                { $limit: 5 },
            ]),
            VisitorSession.countDocuments({ isActive: true }),
            VisitorSession.countDocuments({ lastActive: { $gte: thirtyMinutesAgo } }),
        ]);

        return res.json({
            success: true,
            generatedAt: now.toISOString(),
            activeVisitors,
            sessionsLast30Minutes: lastHourSessions,
            perMinuteTraffic: perMinuteTraffic.map((item) => ({
                minute: item._id.minute,
                visitors: item.visitors,
            })),
            topSources: topSources.map((item) => ({
                source: item._id,
                visits: item.visits,
            })),
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to get traffic data',
            error: error.message,
        });
    }
});

export default router;