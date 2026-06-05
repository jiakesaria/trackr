# frozen_string_literal: true

module API
  module V1
    class CommentsController < API::V1::APIController
      before_action :set_issue
      before_action :set_comment, only: %i[show update destroy]

      def index
        comments = policy_scope(Comment).where(issue: @issue).order(created_at: :asc)
        render json: comments.as_json(include: user_json)
      end

      def show
        authorize @comment
        render json: @comment.as_json(include: user_json)
      end

      def create
        comment = @issue.comments.build(comment_params.merge(user: current_user))
        authorize comment
        comment.save!
        render json: comment.as_json(include: user_json), status: :created
      end

      def update
        authorize @comment
        @comment.update!(comment_params)
        render json: @comment.as_json(include: user_json)
      end

      def destroy
        authorize @comment
        @comment.destroy!
        head :no_content
      end

      private

      def set_issue
        @issue = Issue.find(params[:issue_id])
      end

      def set_comment
        @comment = @issue.comments.find(params[:id])
      end

      def comment_params
        params.require(:comment).permit(:body)
      end

      def user_json
        { user: { only: %i[id email first_name last_name] } }
      end
    end
  end
end
