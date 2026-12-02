document.addEventListener('submit', function (event) {
    var form = event.target;

    if (!(form instanceof HTMLFormElement)) {
        return;
    }

    if (form.querySelector('input[name="taskflow_action"][value="delete"]') === null) {
        return;
    }

    if (!window.confirm('Delete this task?')) {
        event.preventDefault();
    }
});
