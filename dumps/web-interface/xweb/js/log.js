LOG = $.klass({
	init: function( errorEnabled, warningEnabled, logEnabled ) {
		this.errorEnabled = errorEnabled;
		this.warningEnabled = warningEnabled;
		this.logEnabled = logEnabled;
	},
	_klass: {  // static class variables
		error : function(error) {
			if (console && console.error && errorEnabled) {
				console.error(error);
			}
		},
		warning : function(warning) {
			if (console && console.warn && warningEnabled) {
				console.warn(warning);
			}
		},
		log : function(log) {
			if (console && console.log && logEnabled) {
				console.log(log);
			}
		}
	}
});

LOG(true, false, false);