/*
 * jsLocale
 * 
 * Version:  1.0
 *
 * dependencies: - 
 *
 * usage: 
 *	jsLocale.init('de');
 * 	var mystring = jsLocale.getString('Username'); or var mystring = t('Username');
 *
 */

var jsLocale = {
	language : 'en'
};

jsLocale.init = function(langCode) {
	this.language = langCode;
}

jsLocale.getString = function(stringID) {
	var string = this.strings[stringID][this.language];
	if (!string || string.length < 1) {
		return stringID;
	}
	return string;
}

jsLocale.strings = {
	'Username' : {
		en : 'Username',
		de : 'Benutzername'
	},
	'Password' : {
		en : 'Password',
		de : 'Passwort'
	},
	'Login' : {
		en : 'Login',
		de : 'Einloggen'
	},
	'invalid username or password!' : {
		en : 'invalid username or password!',
		de : 'Benutzername oder Passwort falsch!'
	},
	'confirm delete': {
		en: "Do you really want to delete this node and all its contents?",
		de: "Wollen sie diese Node und ihren kompletten Inhalt wirklich löschen?"
	}
};

function t(stringID) {
	return jsLocale.getString(stringID);
}
