App = $.klass({
	init: function(){
		if (window.isApp) {
			jQuery('body').addClass('app');
			document.location.href = 'xweb://init';			
		}
	},
	login: function(username, password) {
		api.login(username, password, function(success){
			loginCallback(success);
			document.location.href = 'xweb://login-callback:' + success;
		});	
	},
	unregisterUpdates : function() {
		api.unRegister(function() {
			document.location.href = 'xweb://unregister-updates-callback';
		});
	}
});
