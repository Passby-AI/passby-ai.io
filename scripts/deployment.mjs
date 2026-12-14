const [githubOwner, githubRepository] = (process.env.GITHUB_REPOSITORY ?? '').split('/');
const githubPagesBuild = Boolean(githubOwner && githubRepository);
const userPagesRepository = githubPagesBuild
  && githubRepository.toLowerCase() === `${githubOwner.toLowerCase()}.github.io`;
export const site = process.env.SITE_URL
  || (githubPagesBuild ? `https://${githubOwner}.github.io` : undefined);
export const base = process.env.BASE_PATH
  || (githubPagesBuild && !userPagesRepository ? `/${githubRepository}` : '/');
