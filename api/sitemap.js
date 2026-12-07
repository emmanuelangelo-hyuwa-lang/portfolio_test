module.exports = (req, res) => {
  const blog = String(req.headers.host).split(':')[0] === 'blog.hyuwa.dev';
  res.redirect(307, blog ? '/sitemaps/blog.xml' : '/sitemaps/main.xml');
};
