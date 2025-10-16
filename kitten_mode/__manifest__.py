{
    'name': 'Kitten Mode',
    'version': '19.0.1.0.0',
    'category': 'Extra Tools',
    'summary': 'Easter egg: Floating kittens activated by ?kitten=1 URL parameter',
    'description': """
        Kitten Mode Easter Egg
        ======================
        Activate floating kittens by adding ?kitten=1 to any Odoo URL.
        Click on kittens to make them pop!

        Features:
        ---------
        * Cute animated kittens floating on screen
        * Meow sound effects on click
        * Fun easter egg for your Odoo instance
        * Easy activation via URL parameter
    """,
    'author': 'Letizia Freda',
    'maintainer': 'Letizia Freda',
    'support': 'letiziafreda@gmail.com',
    'depends': ['web'],
    'data': [],
    'assets': {
        'web.assets_backend': [
            'kitten_mode/static/src/*.css',
            'kitten_mode/static/src/*.js',
        ],
    },
    'images': ['static/description/icon.png'],
    'installable': True,
    'auto_install': False,
    'application': False,
    'license': 'LGPL-3',
    'price': 0.00,
    'currency': 'EUR',
}
