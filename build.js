// Draws rooftop.svg from the time in India, my last 364 days of commits and this repo's stars.
const fs = require('fs'), rooftop = require('./rooftop.js');
const login = process.env.GITHUB_REPOSITORY_OWNER, repo = process.env.GITHUB_REPOSITORY.split('/')[1];
const query = `query($login:String!,$repo:String!){
  user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{contributionCount}}}}}
  repository(owner:$login,name:$repo){stargazerCount}
}`;
(async () => {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query, variables: { login, repo } })
  });
  const { data, errors } = await res.json();
  if (!res.ok || errors) throw new Error(JSON.stringify(errors || res.status));
  const days = data.user.contributionsCollection.contributionCalendar.weeks.flatMap(w => w.contributionDays.map(d => d.contributionCount)).slice(-364);
  while (days.length < 364) days.unshift(0);
  const ist = new Date(Date.now() + 330 * 60000), minutes = ist.getUTCHours() * 60 + ist.getUTCMinutes();
  fs.mkdirSync('dist', { recursive: true });
  // one lantern is mine, then one for each star
  fs.writeFileSync('dist/rooftop.svg', rooftop({ minutes, days, lanterns: 1 + data.repository.stargazerCount }));
  console.log({ minutes, commitDays: days.filter(Boolean).length, stars: data.repository.stargazerCount });
})().catch(e => { console.error(e); process.exit(1); });
