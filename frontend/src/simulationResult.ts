/*
 * ╔═════════════════════════════════════════════════════════════════════════════════════╗
 * ║                                                                                     ║
 * ║  █   █  ███  █   █ █   █     ████  █   █  ███  ████   ███  ████  █   █  ███    ███  ║
 * ║  ██ ██ █   █ ██  █ █   █     █   █ █   █ █   █ █   █ █   █ █   █ █   █ █   █     █  ║
 * ║  █ █ █ █████ █ █ █ █   █     ████  █████ █████ ████  █████ █   █ █ █ █ █████     █  ║
 * ║  █   █ █   █ █  ██ █   █     █   █ █   █ █   █ █  █  █   █ █   █ ██ ██ █   █ █   █  ║
 * ║  █   █ █   █ █   █  ███      ████  █   █ █   █ █   █ █   █ ████  █   █ █   █  ███   ║
 * ║                                                                                     ║
 * ║  HYDROGRID    — Designed & Developed                                                ║
 * ║                                                                                     ║
 * ║  AUTHOR    : Manu Bharadwaj                                                         ║
 * ║  GITHUB    : https://github.com/Manu577228                                          ║
 * ║  YOUTUBE   : https://www.youtube.com/@code-with-Bharadwaj                           ║
 * ║  PORTFOLIO : https://manu-bharadwaj-portfolio.vercel.app/                           ║
 * ║                                                                                     ║
 * ║  © 2026 Manu Bharadwaj. All rights reserved.                                        ║
 * ║                                                                                     ║
 * ╚═════════════════════════════════════════════════════════════════════════════════════╝
 */

import { skipToken, useQuery } from '@tanstack/react-query'
import { client } from './api'
import type { Simulation } from './types'

const queryKey = ['simulation', 'latest']
const storageKey = 'hydrogrid-last-benchmark'

function readSavedBenchmark(): Simulation | undefined {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return
    const result = JSON.parse(raw) as Simulation | null
    if (!result?.scenario || !result.summary || !result.baseline || !result.hydroGrid ||
        !Array.isArray(result.summary.blockedRoadIds) || !Array.isArray(result.summary.activeFloodZoneIds) ||
        !Array.isArray(result.incidents) || !Array.isArray(result.units) ||
        !Array.isArray(result.baselineDispatches) || !Array.isArray(result.hydroGridDispatches)) return
    return result
  } catch {
    return undefined
  }
}

export function useLatestSimulation() {
  return useQuery({ queryKey, queryFn: skipToken, initialData: readSavedBenchmark, gcTime: Infinity }).data
}

export function saveLatestSimulation(result: Simulation) {
  client.setQueryData(queryKey, result)
  try {
    const serialized = JSON.stringify(result)
    if (serialized.length < 1_000_000) localStorage.setItem(storageKey, serialized)
    else localStorage.removeItem(storageKey)
  } catch {
    // The result remains available for this tab and can still be exported.
  }
}
