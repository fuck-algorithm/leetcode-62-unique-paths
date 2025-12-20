import { getStarCache, saveStarCache, isCacheValid } from './indexedDB';

const REPO_OWNER = 'fuck-algorithm';
const REPO_NAME = 'leetcode-62-unique-paths';
export const GITHUB_URL = `https://github.com/${REPO_OWNER}/${REPO_NAME}`;

export async function fetchGitHubStars(): Promise<number> {
  // 先检查缓存
  try {
    const cache = await getStarCache();
    if (cache && isCacheValid(cache)) {
      return cache.count;
    }
    
    // 缓存无效，请求API
    const response = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}`);
    
    if (!response.ok) {
      // 请求失败，返回缓存值或默认值
      if (cache) {
        return cache.count;
      }
      return 0;
    }
    
    const data = await response.json();
    const starCount = data.stargazers_count || 0;
    
    // 保存到缓存
    await saveStarCache(starCount);
    
    return starCount;
  } catch (error) {
    console.error('获取GitHub Stars失败:', error);
    // 尝试返回缓存值
    try {
      const cache = await getStarCache();
      if (cache) {
        return cache.count;
      }
    } catch {
      // 忽略缓存读取错误
    }
    return 0;
  }
}
