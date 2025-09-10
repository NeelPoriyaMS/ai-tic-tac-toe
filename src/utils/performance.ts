/**
 * Performance monitoring utilities for the tic-tac-toe game
 * Provides functions to measure and optimize performance
 */

interface PerformanceMetrics {
  aiCalculationTime: number
  renderTime: number
  animationFrameRate: number
}

/**
 * Measure AI calculation performance
 * @param calculationFn - Function to measure
 * @returns Promise with calculation result and timing
 */
export async function measureAIPerformance<T>(
  calculationFn: () => T | Promise<T>
): Promise<{ result: T; duration: number }> {
  const startTime = performance.now()
  
  try {
    const result = await calculationFn()
    const endTime = performance.now()
    const duration = endTime - startTime
    
    // Log performance warning if AI calculation takes too long
    if (duration > 100) {
      console.warn(`AI calculation took ${duration.toFixed(2)}ms - consider optimization`)
    }
    
    return { result, duration }
  } catch (error) {
    const endTime = performance.now()
    const duration = endTime - startTime
    console.error(`AI calculation failed after ${duration.toFixed(2)}ms:`, error)
    throw error
  }
}

/**
 * Measure component render performance
 * @param componentName - Name of the component being measured
 * @param renderFn - Function that triggers the render
 */
export function measureRenderPerformance(
  componentName: string,
  renderFn: () => void
): void {
  const startTime = performance.now()
  
  renderFn()
  
  // Use requestAnimationFrame to measure after render completion
  requestAnimationFrame(() => {
    const endTime = performance.now()
    const duration = endTime - startTime
    
    if (duration > 16.67) { // More than one frame at 60fps
      console.warn(`${componentName} render took ${duration.toFixed(2)}ms - may cause frame drops`)
    }
  })
}

/**
 * Monitor animation frame rate
 * @param duration - Duration to monitor in milliseconds
 * @returns Promise with average frame rate
 */
export function monitorFrameRate(duration: number = 1000): Promise<number> {
  return new Promise((resolve) => {
    let frameCount = 0
    const startTime = performance.now()
    
    function countFrame() {
      frameCount++
      const currentTime = performance.now()
      
      if (currentTime - startTime < duration) {
        requestAnimationFrame(countFrame)
      } else {
        const actualDuration = currentTime - startTime
        const fps = (frameCount / actualDuration) * 1000
        resolve(fps)
      }
    }
    
    requestAnimationFrame(countFrame)
  })
}

/**
 * Debounce function to limit function calls
 * @param func - Function to debounce
 * @param wait - Wait time in milliseconds
 * @returns Debounced function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null
  
  return (...args: Parameters<T>) => {
    if (timeout) {
      clearTimeout(timeout)
    }
    
    timeout = setTimeout(() => {
      func(...args)
    }, wait)
  }
}

/**
 * Throttle function to limit function calls
 * @param func - Function to throttle
 * @param limit - Time limit in milliseconds
 * @returns Throttled function
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => {
        inThrottle = false
      }, limit)
    }
  }
}

/**
 * Check if the device supports high performance features
 * @returns Object with device capabilities
 */
export function getDeviceCapabilities() {
  return {
    // Check for hardware acceleration support
    supportsWebGL: (() => {
      try {
        const canvas = document.createElement('canvas')
        return !!(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
      } catch {
        return false
      }
    })(),
    
    // Check for CSS animation support
    supportsAnimations: 'animate' in document.createElement('div'),
    
    // Check device memory (if available)
    deviceMemory: (navigator as any).deviceMemory || 'unknown',
    
    // Check connection speed (if available)
    connectionSpeed: (navigator as any).connection?.effectiveType || 'unknown',
    
    // Check for reduced motion preference
    prefersReducedMotion: (() => {
      try {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches
      } catch {
        return false
      }
    })()
  }
}

/**
 * Optimize animations based on device capabilities
 * @returns Recommended animation settings
 */
export function getOptimizedAnimationSettings() {
  const capabilities = getDeviceCapabilities()
  
  return {
    // Disable complex animations on low-end devices
    enableComplexAnimations: capabilities.deviceMemory !== 'unknown' ? 
      capabilities.deviceMemory >= 4 : true,
    
    // Reduce animation duration for slow connections
    animationDuration: capabilities.connectionSpeed === 'slow-2g' || 
                      capabilities.connectionSpeed === '2g' ? 150 : 300,
    
    // Respect user's motion preferences
    enableAnimations: !capabilities.prefersReducedMotion,
    
    // Use hardware acceleration when available
    useHardwareAcceleration: capabilities.supportsWebGL
  }
}