
exports.errorPage = (req, res) => {
    res.status(404).render('errors/404', {
        pageTitle: 'Page Not Found',
        isLoggedIn: req.isLoggedIn,
        user: req.user
    });
}